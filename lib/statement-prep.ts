import crypto from 'node:crypto';
import {balanceReview,sourceShape} from './balance-control';
import {canonicalJson} from './review-pack';
import {rateEvidence,marketFor, reviewJournal} from './eu-market-review';
import { parseAmountToCents, parseBankStatementCsv, type IntakeResult } from './statement-intake';
import { applyAccountingAdjustments } from './statement-accounting';
import { buildRulePack, categoriseAll, type CategorySuggestion, type LearnedRule, type VatTreatment } from './categorisation-engine';
import { ledgerOnlyLines, unreconciledIds, type LedgerLine } from './reconciliation';
import { isKnownJurisdiction, JURISDICTIONS, normaliseJurisdiction } from './jurisdictions';
import { buildReviewPack, renderEntriesCsv, renderReviewPackMarkdown, type ReviewPack } from './review-pack';

// Orchestrates statement CSV -> categorisation -> accountant review pack.
// Pure and stateless: validates the request, runs the three steps, returns the
// result. Nothing is stored or posted. The API route is a thin wrapper.

export const MAX_STATEMENT_CHARS = 2_000_000;
export const MAX_STATEMENT_ROWS = 20_000;

export type StatementPrepRequest = {
  baseline_ref?:unknown;account_changes?:unknown;amendment_ref?:unknown;
  company_name?: unknown;
  jurisdiction?: unknown;
  vat_registered?: unknown;
  period_start?: unknown;
  period_end?: unknown;
  csv_text?: unknown;
  evidence_csv?: unknown;
  state?: unknown;
  tax_decision?: unknown;
  local_evidence?: unknown;
  date_order?: unknown;
  currency?: unknown;
  opening_balance?: unknown; // optional statement balances enable the continuity check
  closing_balance?: unknown;
};

// Things learned from earlier rounds (saved packs): what the owner uploaded or
// answered, and what a reviewer corrected. All optional; absent means first run.
export type PrepExtras = {
  learned_rules?: LearnedRule[];
  document_links?: Record<string, string[]>;
  overrides?: Record<string, { category_code: string; vat_treatment: VatTreatment; vat_rate?: number }>;
  ledger_lines?: LedgerLine[]; // posted ledger movements for this bank account; enables the reconciliation check
  dismissed_duplicates?: string[]; // transaction ids the owner confirmed are real
};

export type StatementPrepResult = {
  balance:ReturnType<typeof balanceReview>;
  pack: ReviewPack;
  markdown: string;
  entries_csv: string;
  journal_review_csv?: string;
  intake: {
    imported: number;
    rejected_count: number;
    rejected_sample: IntakeResult['rejected'];
    warnings: string[];
    detected: IntakeResult['detected'];
  };
};

function httpError(message: string, status: number) {
  const error = new Error(message);
  (error as Error & { status?: number }).status = status;
  return error;
}

function isoDay(value: unknown, field: string): string {
  const text = String(value ?? '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) throw httpError(`${field} must be a date like 2026-03-31`, 400);
  const probe = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (probe.getUTCFullYear() !== Number(match[1]) || probe.getUTCMonth() !== Number(match[2]) - 1 || probe.getUTCDate() !== Number(match[3])) {
    throw httpError(`${field} is not a real calendar date`, 400);
  }
  return text;
}

export function prepareStatementReview(request: StatementPrepRequest, generatedAt?: number, extras: PrepExtras = {}): StatementPrepResult {
  const companyName = String(request.company_name ?? '').trim().slice(0, 200);
  if (!companyName) throw httpError('company_name is required', 400);
  if (request.jurisdiction !== undefined && !isKnownJurisdiction(request.jurisdiction)) throw httpError(`jurisdiction must be one of ${Object.keys(JURISDICTIONS).join(', ')}`, 400);
  const jurisdictionInput = normaliseJurisdiction(request.jurisdiction);
  const country = JURISDICTIONS[jurisdictionInput];
  const periodStart = isoDay(request.period_start, 'period_start');
  const periodEnd = isoDay(request.period_end, 'period_end');
  if (periodStart > periodEnd) throw httpError('period_start must not be after period_end', 400);
  const csv = typeof request.csv_text === 'string' ? request.csv_text : '';
  if (!csv.trim()) throw httpError('csv_text is required', 400);
  if (csv.length > MAX_STATEMENT_CHARS) throw httpError(`statement is larger than ${MAX_STATEMENT_CHARS} characters`, 413);
  const dateOrder = request.date_order === 'MDY' || request.date_order === 'auto' ? request.date_order : 'DMY';
  const profile=marketFor(jurisdictionInput);
  const currencyInput = String(request.currency ?? profile?.currency ?? ({GB:'GBP',US:'USD',CH:'CHF',GE:'GEL'} as Record<string,string>)[jurisdictionInput] ?? 'EUR').trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(currencyInput)) throw httpError('currency must be a 3-letter code', 400);
  const countryNotes: string[] = [];
  if (profile) {
    countryNotes.push(profile.name+' — '+profile.rate+'% standard reference, '+profile.from+' onward. '+(profile.verifiedOn?'Last checked '+profile.verifiedOn:'Historical only through '+profile.historicalThrough)+'. '+profile.note);
    countryNotes.push('Check registration, exemptions, supply location and reverse charge before approval. Review labels are generic. '+profile.sources.join(' '));
    if (periodStart<profile.from || !['CHECKED','HISTORICAL'].includes(rateEvidence(jurisdictionInput,periodEnd))) countryNotes.push('Outside the sourced window. Obtain a current national rule before relying on any rate.');
  } else if (request.vat_registered === true && !country.has_vat) countryNotes.push(`${country.name}: ${country.note} VAT was therefore not coded.`);
  else if (country.vat_status === 'UNVERIFIED' && jurisdictionInput !== 'GENERIC') countryNotes.push(`${country.name} VAT rates are unverified (not checked against ${country.authority}). Confirm them before relying on any VAT figure.`);
  const vatRegistered = request.vat_registered === true && country.has_vat;

  const intake = parseBankStatementCsv(csv, { currency: currencyInput, date_order: dateOrder });
  if (intake.transactions.length > MAX_STATEMENT_ROWS) throw httpError(`statement has more than ${MAX_STATEMENT_ROWS} rows`, 413);
  if (intake.transactions.length === 0) {
    const shape=sourceShape(csv);
    if(!(shape.valid&&shape.rows.length===1&&typeof request.evidence_csv==='string'&&request.evidence_csv.trim())){
    const reason = intake.warnings[0] || (intake.rejected.length ? `all ${intake.rejected.length} rows were rejected (${intake.rejected[0].reason})` : 'no transactions found');
    throw httpError(`no usable transactions: ${reason}`, 422);
    }
  }

  const rulePack = buildRulePack(jurisdictionInput);
  const balance = (raw: unknown, field: string): number | null => {
    if (raw === undefined || raw === null || String(raw).trim() === '') return null;
    const cents = parseAmountToCents(String(raw));
    if (cents === null) throw httpError(`${field} is not a valid amount`, 400);
    return cents;
  };
  const openingBalance = balance(request.opening_balance, 'opening_balance');
  const closingBalance = balance(request.closing_balance, 'closing_balance');
  if ((openingBalance === null) !== (closingBalance === null)) throw httpError('give both opening_balance and closing_balance, or neither', 400);

  const dismissed = new Set(extras.dismissed_duplicates || []);
  const transactions = intake.transactions.map(tx => (tx.possible_duplicate_of && dismissed.has(tx.transaction_id) ? { ...tx, possible_duplicate_of: null } : tx));
  const names = new Map(rulePack.categories.map(category => [category.code, category.name]));
  const categorised = categoriseAll(transactions, rulePack, extras.learned_rules || [], { vat_registered: vatRegistered });
  const overridden: CategorySuggestion[] = categorised.map(suggestion => {
    const override = extras.overrides?.[suggestion.transaction_id];
    if (!override || !names.has(override.category_code)) return suggestion;
    return { ...suggestion, category_code: override.category_code, category_name: names.get(override.category_code)!, vat_treatment: override.vat_treatment, vat_rate: vatRegistered && override.vat_rate !== undefined ? override.vat_rate : suggestion.vat_rate, confidence: 1, reason: 'LEARNED_RULE' as const, needs_review: false, notes: [...suggestion.notes, 'Set by a reviewer correction.'] };
  });
  const adjusted = applyAccountingAdjustments(transactions, overridden, {
    company_name: companyName,
    base_currency: currencyInput,
    opening_balance_cents: openingBalance,
    closing_balance_cents: closingBalance,
    period: { start: periodStart, end: periodEnd }
  });
  if(transactions.some(tx=>tx.currency==='XAF' && tx.amount_cents%100!==0)) throw httpError('XAF requires whole francs',400);
  const currencyById = new Map(transactions.map(tx => [tx.transaction_id, tx.currency] as const));
  const suggestions = (profile||['US','GB','CH','GE'].includes(jurisdictionInput)) ? adjusted.suggestions.map(s=>({
    ...s, needs_review:true,
    vat_rate:jurisdictionInput!=="TZ" && currencyInput===profile?.currency && currencyById.get(s.transaction_id)===currencyInput && (s.vat_treatment==='INPUT_VAT_DOMESTIC'||s.vat_treatment==='OUTPUT_VAT_DOMESTIC') ? s.vat_rate : null
  })) : adjusted.suggestions;
  const pack = buildReviewPack({
    company: { name: companyName, jurisdiction: jurisdictionInput, vat_registered: vatRegistered },
    period: { start: periodStart, end: periodEnd },
    transactions,
    suggestions,
    document_links: extras.document_links,
    accounting_findings: adjusted.findings,
    unreconciled_transaction_ids: extras.ledger_lines ? unreconciledIds(transactions, extras.ledger_lines) : undefined,
    base_currency: currencyInput,
    generated_at: generatedAt
  });
  if (profile) pack.limitations.push(...countryNotes);
  const balanceResult=balanceReview(transactions,jurisdictionInput,currencyInput,pack.period,request.evidence_csv,request.state,intake.rejected.length,request.tax_decision,request.local_evidence,csv,openingBalance,closingBalance);
  if(extras.ledger_lines && (ledgerOnlyLines(transactions,extras.ledger_lines).length||unreconciledIds(transactions,extras.ledger_lines).length)){
    balanceResult.balanced=false;
    balanceResult.holds.push('Missing or ambiguous ledger allocation');
    balanceResult.proposed_csv='';
  }
  pack.limitations.push(balanceResult.balanced?'Statement and journal controls passed. Tax review is separate.':'Unverified statement. '+balanceResult.holds.slice(0,5).join('; '));
  pack.pack_hash=crypto.createHash('sha256').update(canonicalJson([pack.pack_hash,request,balanceResult])).digest('hex');
  return {
    balance:balanceResult,
    ...(profile ? {journal_review_csv:reviewJournal(jurisdictionInput,pack.entries,vatRegistered).csv} : {}),
    pack,
    markdown: renderReviewPackMarkdown(pack),
    entries_csv: renderEntriesCsv(pack),
    intake: {
      imported: intake.transactions.length,
      rejected_count: intake.rejected.length,
      rejected_sample: intake.rejected.slice(0, 25).map(row => ({ ...row, raw: row.raw.slice(0, 200) })),
      warnings: [...countryNotes, ...intake.warnings],
      detected: intake.detected
    }
  };
}

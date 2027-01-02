import {archive,confirmArchive} from '../../../../lib/customer-archive';
import {productionGuard} from '../../../../lib/production-guard';
import {approvedJournal} from '../../../../lib/pack-lifecycle';
import { NextRequest, NextResponse } from 'next/server';
import { statusFor } from '../../../../lib/finclose-backend';
import { authorisePackCall, documentStore, httpError, packStore, readJsonBody } from '../../../../lib/pack-route-support';
import { deletePack, getPack, recordCorrection, recordOwnerAnswer, signOffEnabled, signOffPack, type LoadedPack } from '../../../../lib/pack-lifecycle';
import { buildRulePack } from '../../../../lib/categorisation-engine';
import { buildJournal, journalCsv } from '../../../../lib/chart-of-accounts';
import { applyOverrides } from '../../../../lib/account-map-custom';
import { allowedVatRates, summariseVat } from '../../../../lib/vat-summary';
import { packPortfolioStatus } from '../../../../lib/pack-portfolio';
import { buildVatReturnWorksheet, vatReturnCsv } from '../../../../lib/vat-return';
import { brandingForOrganization } from '../../../../lib/partner-route-support';
import { brandPackMarkdown } from '../../../../lib/partner-layer';

export const dynamic = 'force-dynamic';
const NO_STORE = { 'Cache-Control': 'no-store' };

type Ctx = { params: { packId: string } };

async function accountMapFor(loaded: LoadedPack) {
  const overrides = await (await packStore()).accountOverrides(loaded.record.company_id);
  return applyOverrides(loaded.result.pack.company.jurisdiction, overrides);
}

async function view(loaded: LoadedPack) {
  const jurisdiction = loaded.result.pack.company.jurisdiction;
  const vat = summariseVat(loaded.result.pack);
  const branding = await brandingForOrganization(loaded.record.organization_id).catch(() => null);
  return {
    continuity:loaded.continuity,
    signed_journal_csv: loaded.record.status==='SIGNED_OFF'&&loaded.result.balance.balanced&&loaded.result.balance.taxReviewed&&loaded.record.signoff?.pack_hash===loaded.result.pack.pack_hash&&loaded.record.signoff.by!==loaded.record.created_by ? approvedJournal(loaded):undefined,
    record: loaded.record,
    ...loaded.result,
    markdown: brandPackMarkdown(loaded.result.markdown, branding),
    branding,
    vat_summary: vat,
    vat_return: buildVatReturnWorksheet(loaded.result.pack, vat),
    journal: buildJournal(loaded.result.pack, await accountMapFor(loaded)),
    portfolio_status: packPortfolioStatus(loaded.record, loaded.result.pack),
    options: {
      categories: buildRulePack(jurisdiction).categories,
      vat_rates: allowedVatRates(jurisdiction),
      signoff_enabled: signOffEnabled()
    }
  };
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const denied=await productionGuard('review-packs/[packId]',req);
  if(denied)return denied;
  try {
    const caller = await authorisePackCall(req, req.nextUrl.searchParams.get('company_id'), 'VIEWER');
    if(req.nextUrl.searchParams.get('format')==='archive'){
      const a=await archive(await packStore(),ctx.params.packId,caller.company_id);
      return new NextResponse(a.data,{headers:{...NO_STORE,'Content-Type':'application/json','Content-Disposition':'attachment; filename="finbuks-'+a.record.pack_id+'-r'+a.record.revision+'.json"'}});
    }
    const loaded = await getPack(await packStore(), ctx.params.packId, caller.company_id);
    if(loaded.continuity?.holds.length&&req.nextUrl.searchParams.has('format'))throw httpError('Resolve prior-period holds before exporting',409);
    if(req.nextUrl.searchParams.get('format')==='approved_csv'){
      return new NextResponse(approvedJournal(loaded),{headers:{...NO_STORE,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="approved-journal.csv"'}});
    }
    if (req.nextUrl.searchParams.get('format') === 'journal_csv') {
      return new NextResponse(journalCsv(buildJournal(loaded.result.pack, await accountMapFor(loaded))), { headers: { ...NO_STORE, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="proposed-journal.csv"' } });
    }
    if (req.nextUrl.searchParams.get('format') === 'vat_csv') {
      const worksheet = buildVatReturnWorksheet(loaded.result.pack, summariseVat(loaded.result.pack));
      if (!worksheet) throw httpError('this company is not marked VAT-registered, so there is no VAT worksheet', 409);
      return new NextResponse(vatReturnCsv(worksheet), { headers: { ...NO_STORE, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="vat-worksheet.csv"' } });
    }
    return NextResponse.json(await view(loaded), { headers: NO_STORE });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: statusFor(error) });
  }
}

// POST body: { company_id, action, ... }
//   answer:   transaction_id, document_ids?, note?, confirm_duplicate?        (ACCOUNTANT; cited documents must be CLEAN)
//   correct:  transaction_id, category_code, vat_treatment, vat_rate?, remember?   (ACCOUNTANT)
//   sign_off: pack_hash, note?, accept_open_items?                             (APPROVER; off unless FINCLOSE_SIGNOFF_ENABLED=true)
export async function POST(req: NextRequest, ctx: Ctx) {
  const denied=await productionGuard('review-packs/[packId]',req);
  if(denied)return denied;
  try {
    const body = await readJsonBody(req, 20_000);
    const action = String(body.action || '');
    if (!['confirm_archive','answer', 'correct', 'sign_off'].includes(action)) throw httpError("action must be 'answer', 'correct' or 'sign_off'", 400);
    const caller = await authorisePackCall(req, body.company_id, action === 'sign_off' ? 'APPROVER' : 'ACCOUNTANT');
    const store = await packStore();
    if(action==='confirm_archive'){
      await confirmArchive(store,ctx.params.packId,caller.company_id,body.archive_hash);
      return NextResponse.json({confirmed:true},{headers:NO_STORE});
    }
    const actor = { user_id: caller.user_id };
    let loaded: LoadedPack;
    if (action === 'answer') loaded = await recordOwnerAnswer(store, ctx.params.packId, caller.company_id, actor, body, await documentStore());
    else if (action === 'correct') loaded = await recordCorrection(store, ctx.params.packId, caller.company_id, actor, body);
    else loaded = await signOffPack(store, ctx.params.packId, caller.company_id, actor, body, undefined, await documentStore());
    return NextResponse.json(await view(loaded), { headers: NO_STORE });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: statusFor(error) });
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const denied=await productionGuard('review-packs/[packId]',req);
  if(denied)return denied;
  try {
    const caller = await authorisePackCall(req, req.nextUrl.searchParams.get('company_id'), 'ADMIN');
    await deletePack(await packStore(), ctx.params.packId, caller.company_id);
    return NextResponse.json({ deleted: true }, { headers: NO_STORE });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: statusFor(error) });
  }
}

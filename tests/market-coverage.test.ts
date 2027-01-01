import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareStatementReview } from '../lib/statement-prep.ts';
import { parseBankStatementCsv } from '../lib/statement-intake.ts';
import { unreconciledIds } from '../lib/reconciliation.ts';
import { buildJournal } from '../lib/chart-of-accounts.ts';
import { standardVatRate, JURISDICTIONS } from '../lib/jurisdictions.ts';
import { solutions, solutionDirectory } from '../app/solutions-data.ts';

for (const [country, currency] of Object.entries({US:'USD',GE:'GEL',DE:'EUR',GB:'GBP',EE:'EUR',LT:'EUR',LV:'EUR',FI:'EUR'})) {
  test(country + ' synthetic statement, currency guard and jurisdiction boundary', () => {
    const csv_text = ['date,amount,currency,counterparty,description',
      '2026-04-10,125.50,'+currency+',Example,invoice 12',
      '2026-04-11,-9.50,CHF,Sample,bank fee'].join('\n');
    const {transactions} = parseBankStatementCsv(csv_text);
    assert.equal(transactions.length,2);
    const line = {ledger_id:'test',amount_cents:12550,currency,date:'2026-04-11'};
    assert.deepEqual(unreconciledIds(transactions,[line]),[transactions[1].transaction_id]);
    assert.equal(unreconciledIds(transactions,[{...line,currency:'JPY'}]).length,2);
    const req = {company_name:'Synthetic',period_start:'2026-04-01',period_end:'2026-04-30',currency,csv_text,jurisdiction:country};
    if (country==='GE') assert.throws(()=>prepareStatementReview(req,1),/jurisdiction must be/);
    const jurisdiction = country==='GE'?'GENERIC':country;
    const {pack,intake,entries_csv} = prepareStatementReview({...req,jurisdiction},1,{ledger_lines:[line]});
    assert.equal(intake.imported,2);
    assert.equal(pack.summary.base_currency,currency);
    assert.ok(entries_csv.includes(currency));
    assert.ok(buildJournal(pack).skipped.some(row=>row.reason.includes('foreign currency')));
    if(country==='US'||country==='GE') assert.equal(standardVatRate(country==='US'?'US':'GENERIC','2026-04-10'),null);
    if(country==='US') assert.equal(JURISDICTIONS.US.has_vat,false);
  });
}
test('firm directory, demo route and plan are explicit',()=>{
  assert.equal(solutionDirectory.find(x=>x.path==='partners')?.title,'Accounting Firms');
  assert.equal(solutions.partners.href,'#practice-demo');
  assert.match(solutions.partners.partnerTitle,/€199.*10 client entities/);
  assert.match(solutions.partners.partnerBody,/€15/);
});

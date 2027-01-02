import test from 'node:test';
import assert from 'node:assert/strict';
import {rateEvidence,referenceSource,markets, reviewJournal} from '../lib/eu-market-review.ts';
import {standardVatRate,normaliseJurisdiction} from '../lib/jurisdictions.ts';
import {prepareStatementReview} from '../lib/statement-prep.ts';
import {liability} from '../hosteurope/review.mjs';

const rates={FR:20,IT:22,ES:21,NL:21,BE:21,AT:20,IE:23,PL:23,SE:25,DK:25,PT:23,FI:25.5,LV:21,LT:21,BG:20,HR:25,CY:19,CZ:21,GR:24,HU:27,LU:17,MT:18,RO:21,SK:23,SI:22,CM:19.25,TZ:18,ZA:15,MU:15};
for(const [code,rate] of Object.entries(rates)){
 const market=markets[code as keyof typeof markets];
 test(code+' national standard comparison and scope stops',()=>{
  assert.equal(normaliseJurisdiction(code),code);
  assert.equal(standardVatRate(normaliseJurisdiction(code),'2026-09-31'),null);
  assert.equal(standardVatRate(normaliseJurisdiction(code),'2027-02-01'),null);
  assert.equal(standardVatRate(normaliseJurisdiction(code),market.from),rate);
  assert.ok(market.sources.every(url=>url.startsWith('https://')));
  const sale={id:'sale',currency:market.currency,net:10000,collected:100*rate,date:'2026-10-12',invoice:'invoice-1',
   mainland:true,buyerRegistered:true,withholdingAgent:false,paymentEvidence:'bank-1',surchargeEvidence:'local-1',decision:'reviewer-1',registered:true,domestic:true,territoryEvidence:'address-1',taxPointEvidence:'delivery-1',
   reverseCharge:false,specialScheme:false,marketplace:false,category:'standard-domestic'};
  const compare=(change={})=>{
   const x={...sale,...change};
   return liability({market:code,period:x.date.slice(0,7),sales:[x],remittances:[]});
  };
  if(code==='TZ') for(const x of [{mainland:false},{buyerRegistered:false},{withholdingAgent:true},{paymentEvidence:''}]) assert.equal(compare(x).expected,null);
  if(code==='CM') assert.equal(compare({surchargeEvidence:''}).expected,null);
  const extended = ["FR","BE","HU","IT","ES","NL","AT","PL","SE","DK","PT","FI","LV","LT","BG","HR","CY","CZ","GR","LU","MT","SK","SI","ZA","MU"].includes(code);
  for(const date of ['2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-31']){
   const allowed = date==='2026-12-31'||((extended||code==='IE')&&date<='2027-01-02');
   assert.equal(compare({date}).expected,allowed?100*rate:null,code+' '+date);
   assert.equal(standardVatRate(normaliseJurisdiction(code),date),allowed?rate:null);
   assert.equal(compare({date,reverseCharge:true}).expected,null);
  }
  assert.equal(compare().expected,100*rate);
  assert.equal(compare({category:'exempt',certificate:'authority-evidence'}).expected,0);
  for(const change of [{category:'exempt'},{date:'1990-01-01'},{date:'2027-02-01'},{reverseCharge:true},{specialScheme:true},
   {registered:false},{territoryEvidence:''},{taxPointEvidence:''},{domestic:false},{marketplace:true}])
    assert.equal(compare(change).expected,null,JSON.stringify(change));
 });
 test(code+' statement, payroll, receipt, FX and generic mapped journal',()=>{
  const input={company_name:'Synthetic',jurisdiction:code,period_start:'2026-10-01',period_end:'2026-10-31',vat_registered:true,
   csv_text:['date,amount,currency,counterparty,description','2026-10-01,-100.00,'+market.currency+',Employer,salary',
    '2026-10-02,-15.00,USD,Slack,subscription','2026-10-03,-25.00,'+market.currency+',Amazon Web Services,hosting'].join('\n')};
  const result=prepareStatementReview(input);
  assert.equal(result.intake.imported,3);
  assert.equal(result.pack.posting,'NO_EXTERNAL_POSTING');
  assert.match(result.journal_review_csv!,/MATCH_PAYROLL_PROVIDER_REPORT/);
  assert.match(result.journal_review_csv!,/REQUIRE_DATED_FX_EVIDENCE/);
  assert.match(result.journal_review_csv!,/CHECK_PLACE_OF_SUPPLY_VAT_IDS_AND_REVERSE_CHARGE/);
  assert.match(result.journal_review_csv!,/MISSING_RECEIPT_OR_INVOICE/);
  const doc=result.pack.entries.find(e=>e.amount_cents===-2500)!;
  const linked=prepareStatementReview(input,undefined,{document_links:{[doc.transaction_id]:['synthetic-receipt']}});
  const row=reviewJournal(code,linked.pack.entries,true).rows.find(r=>r.id===doc.transaction_id)!;
  const clearing=reviewJournal(code,[{...linked.pack.entries[0],category_code:'REVENUE_PAYOUT'}],true).rows[0];
  assert.ok(clearing.flags.includes('MATCH_CLEARING_EVIDENCE'));
  assert.equal(clearing.debit,'Processor clearing');
  assert.equal(row.credit,'Bank');
  assert.equal(row.minor,code==="CM"?25:2500);
  assert.ok(!row.flags.includes('MISSING_RECEIPT_OR_INVOICE'));
  assert.equal(linked.pack.entries.find(e=>e.transaction_id===doc.transaction_id)?.status,'NEEDS_REVIEW');
 });
}

test('source versions, freshness and future cutoffs are separate',()=>{
 assert.equal(standardVatRate('FI','2024-08-31'),24);
 assert.equal(standardVatRate('FI','2024-09-01'),25.5);
 assert.equal(standardVatRate('FI','2024-02-31'),null);
 assert.match(referenceSource('FR','2026-12-31'),/026950057/);
 assert.match(referenceSource('FR','2027-01-01'),/054526012/);
 for(const code of ['HU','FR','BE','IE']){
  assert.equal(rateEvidence(code,'2027-01-03','2027-01-02'),'OUT_OF_SCOPE');
  assert.equal(rateEvidence(code,'2027-01-03','2027-02-01'),'CONFIRM_CURRENT_LAW');
  assert.equal(rateEvidence(code,'2027-01-03','2027-02-02'),'REFRESH_REQUIRED');
  assert.equal(rateEvidence(code,'2027-01-02','2027-03-01'),'CHECKED');
 }
 for(const code of ['CM','TZ','RO'])assert.equal(rateEvidence(code,'2027-01-01','2027-01-02'),'MANUAL_ONLY');
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {liability,rateIndex,convert,settlement,drafts} from './review.mjs';
const sale={id:'inv-1',date:'2026-04-04',net:25000,currency:'USD',invoice:'test-invoice',decision:'review-12',registered:true,nexus:'confirmed',domestic:true,category:'standard-retail-goods',marketplace:false,locality:'synthetic',localSource:'sample evidence',localBps:200,localFrom:'2026-04-01',localThrough:'2026-04-30',collected:2063};
const report=(changes={},market='TX',remittances=[])=>liability({market,period:'2026-04',sales:[{...sale,...changes}],remittances});
test('Texas Comptroller example, remittance and conditional stops',()=>{
 const r=report({},'TX',[{period:'2026-04',market:'TX',currency:'USD',amount:2063,date:'2026-05-05',id:'pay-1',receipt:'sample'}]);
 assert.equal(r.expected,2063);assert.equal(r.review,false);
 for(const change of [{localThrough:'2026-04-02'},{nexus:'unknown'},{localBps:201},{localSource:''},{category:'service'},{category:'exempt'},{net:-1},{marketplace:true}])assert.equal(report(change).expected,null);
 assert.equal(report({category:'exempt',certificate:'ex-1',collected:0}).expected,0);
 assert.ok(report({collected:0}).review);
 assert.throws(()=>report({},'CA'));
});
test('Documented domestic rates and uncertain registration',()=>{
 for(const [market,currency,tax] of [['GE','GEL',1800],['EE','EUR',2400],['GB','GBP',2000],['DE','EUR',1900]]){
  const x={currency,net:10000,category:'standard-domestic'};
  assert.equal(report(x,market).expected,tax);
  assert.equal(report({...x,registered:false},market).expected,null);
  assert.equal(report({...x,domestic:false},market).expected,null);
 }
});
test('Dated rates preserve provenance, transfers, refunds, fees and settlement differences',()=>{
 const r={date:sale.date,from:'USD',to:'GEL',rate:'2.505',source:'fixture',reference:'bank-statement-1'};
 const rates=rateIndex([r]);
 const fx=(amount_cents,date=sale.date)=>convert({amount_cents,date,currency:'USD'},'GEL',rates);
 assert.equal(fx(100).converted,251);assert.equal(fx(-100).converted,-251);
 assert.deepEqual(fx(100).observation,r);assert.equal(fx(100).amount_cents,100);
 assert.equal(settlement([fx(100),fx(-100)],0).difference,0);
 assert.equal(settlement([fx(10000),fx(-100),fx(-200)],24298).difference,0);
 assert.equal(settlement([fx(10000),fx(-100),fx(-200)],24300).difference,2);
 assert.throws(()=>settlement([fx(100,'2026-04-05')],250));
 assert.throws(()=>rateIndex([r,r]));
});
test('Provider draft shape, signs, approval and balance',()=>{
 const d={signed:12500,qbo:'42',xero:'400',approved:true},c={signed:-12500,qbo:'43',xero:'500',approved:true};
 const r=drafts(sale.date,'Sample journal',[d,c]);
 assert.equal(r.quickbooks.Line[1].JournalEntryLineDetail.PostingType,'Credit');
 assert.equal(r.quickbooks.Line[1].Amount,125);
 assert.equal(r.xero.ManualJournals[0].JournalLines[1].LineAmount,-125);
 assert.throws(()=>drafts(sale.date,'Sample',[d,d]));
 assert.throws(()=>drafts(sale.date,'Sample',[d,{...c,approved:false}]));
});

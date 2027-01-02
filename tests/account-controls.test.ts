import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareStatementReview as prep} from '../lib/statement-prep.ts';
import {scopedHeader,evidenceHeader} from '../lib/balance-control.ts';
import {marketFor} from '../lib/eu-market-review.ts';
import {validateStatement} from '../lib/strict-statement.ts';
const header='account_id,statement_id,date,amount,currency,description';
const date='2026-10-01',end='2026-10-31';
const base={company_name:'QA',period_start:date,period_end:end};
const control=(a:string,c:string,o:number,e:number,n:number)=>['statement','',c,o,e,n,'bank-'+a,end,'','',a,'s-'+a].join(',');
const line=(a:string,c:string,amount:string)=>[a,'s-'+a,date,amount,c,'"Invoice, ""Smith"" paid"'].join(',');
function evidence(t:{id:string;currency:string;account:string;minor:number},ref:string,kind='transfer',value=t.minor){
 return [kind,t.id,t.currency,value,'','',ref,date,'','',t.account,'s-'+t.account].join(',');
}
for(const jurisdiction of 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE GB US CH GE'.split(' ')){
 test(jurisdiction+' account-specific two-way transfers and no-activity period',()=>{
  const c=marketFor(jurisdiction)?.currency||({CH:'CHF',GB:'GBP',US:'USD',GE:'GEL'} as Record<string,string>)[jurisdiction]||'EUR';
  const csv_text=[header,line('wise',c,'-9.00'),line('bank',c,'9.00'),line('bank',c,'-4.00'),line('wise',c,'4.00')].join('\r\n');
  const req={...base,jurisdiction,csv_text};
  const {links}=prep(req).balance;
  const rows=[scopedHeader,control('wise',c,1000,500,2),control('bank',c,200,700,2),...links.map((t,i)=>evidence(t,['x:out','x:in','y:out','y:in'][i]))];
  const run=(e:string[])=>prep({...req,evidence_csv:e.join('\n')}).balance;
  assert.deepEqual(run(rows).holds,[]);
  assert.match(run(rows).proposed_csv,/wise","s-wise/);
  for(const edits of [[control('wise',c,1000,501,2),control('bank',c,200,699,2)],[control('wise',c,1000,500,1),control('bank',c,200,700,3)],[rows[1],rows[1]]]){
   assert.equal(run([scopedHeader,...edits,...rows.slice(3)]).proposed_csv,'');
  }
  assert.equal(run([...rows.slice(0,3),rows[3].replace('wise,s-wise','bank,s-bank'),...rows.slice(4)]).balanced,false);
  const empty=(closing:number)=>prep({...req,csv_text:header,evidence_csv:[scopedHeader,control('bank',c,200,closing,0),control('wise',c,0,0,0)].join('\n')}).balance;
  assert.equal(empty(200).balanced,true);
  assert.equal(empty(200).proposed_csv.split('\n').length,1);
  assert.equal(empty(199).balanced,false);
 });
}
test('quoted debit and credit, embedded newline, decimal comma, ambiguous precision and malicious cells',()=>{
 const csv_text='Booking date;Debit;Credit;CCY;Details\r\n2026-10-01;"1,25";;EUR;"A; B\r\n""C"""';
 const req={...base,csv_text};
 const [t]=prep(req).balance.links;
 const evidence_csv=[evidenceHeader,'statement,,EUR,200,75,1,bank,'+end+',,','expense,'+t.id+',EUR,-125,,,invoice,'+date+',,'].join('\n');
 assert.deepEqual(prep({...req,evidence_csv}).balance.holds,[]);
 for(const bad of ['"bad','"x"z','" =1+2"','"\u200b@SUM()"'])assert.throws(()=>validateStatement('a,b\n1,'+bad));
});
test('whole units and visible duplicate across versus within accounts',()=>{
 for(const currency of ['JPY','XAF']){
  const csv_text=[header,line('aa',currency,'9'),line('bb',currency,'9')].join('\n');
  const req={...base,currency,csv_text};
  const {links}=prep(req).balance;
  assert.equal(links[0].minor,9);
  const evidence_csv=[scopedHeader,control('aa',currency,0,9,1),control('bb',currency,0,9,1),...links.map((t,i)=>evidence(t,'sale'+i,'sale'))].join('\n');
  assert.deepEqual(prep({...req,evidence_csv}).balance.holds,[]);
  assert.equal(prep({...req,evidence_csv,csv_text:csv_text.replace('bb,s-bb','aa,s-aa')}).balance.balanced,false);
 }
});
test('cross-account FX transfer with fee and explicit one-unit rounding',()=>{
 const csv_text=[header,line('wise','USD','-10.02'),line('bank','EUR','9.00')].join('\n');
 const req={...base,currency:'EUR',csv_text};
 const [a,b]=prep(req).balance.links;
 const rows=[scopedHeader,control('wise','USD',1002,0,1),control('bank','EUR',0,900,1),'fx,EUR,USD,0,,,nbg,'+date+',9,10,,',
   evidence(a,'move:out','transfer',-1000),evidence(a,'fee-a','fee',-1),evidence(a,'round-a','rounding',-1),evidence(b,'move:in')];
 const run=(csv:string[])=>prep({...req,evidence_csv:csv.join('\n')}).balance;
 assert.deepEqual(run(rows).holds,[]);
 assert.equal(run(rows.filter((_,i)=>i!==6)).balanced,false);
 assert.equal(run(rows.filter((_,i)=>i!==3)).balanced,false);
});

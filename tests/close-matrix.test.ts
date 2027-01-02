import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareStatementReview} from '../lib/statement-prep.ts';
import {evidenceHeader,balanceReview} from '../lib/balance-control.ts';
import {states} from '../lib/state-references.ts';
import {marketFor} from '../lib/eu-market-review.ts';
import {standardVatRate} from '../lib/jurisdictions.ts';
import {createPack,signOffPack,approvedJournal,readPackInput} from '../lib/pack-lifecycle.ts';
import {InMemoryPackStore} from '../lib/pack-store.ts';
import {unreconciledIds,ledgerOnlyLines} from '../lib/reconciliation.ts';
import {parseBankStatementCsv} from '../lib/statement-intake.ts';

const codes='AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE GB US CH GE'.split(' ');
const date='2026-10-12',end='2026-10-31';
const local=(state:string)=>({state,locality:'district-001',source:'https://example.invalid/rules',from:'2026-10-01',to:end,
 nexus:'memo-1',taxability:'memo-2',marketplace:'memo-3',exemption:'memo-4',remittance:'memo-5'});
function fixture(code:string){
 const base=marketFor(code)?.currency||({GB:'GBP',US:'USD',CH:'CHF',GE:'GEL'} as Record<string,string>)[code]||'EUR';
 const foreign=base==='USD'?'EUR':'USD';
 const csv=['date,amount,currency,counterparty,description',date+',93.00,'+base+',Client,invoice 100',date+',-1.00,'+foreign+',LHV,bank fee'].join('\n');
 const req={company_name:'Fixture',jurisdiction:code,currency:base,csv_text:csv,period_start:'2026-10-01',period_end:end,
 state:'TX',local_evidence:local('TX'),tax_decision:'memo-1'};
 const draft=prepareStatementReview(req);
 const [a,b]=draft.balance.links.map(x=>x.id);
 const evidence_csv=[evidenceHeader,'statement,,'+base+',100,9400,1,main,'+end+',,','statement,,'+foreign+',200,100,1,other,'+end+',,',
 'fx,'+base+','+foreign+',0,,,rate-1,'+date+',3,2',
 ...[['sale',10000],['fee',-300],['refund',-250],['chargeback',-150]].map(([kind,value])=>[kind,a,base,value,'','',kind+'-ref',date,'',''].join(',')),
 'fee,'+b+','+foreign+',-100,,,fee-2,'+date+',,'].join('\n');
 return {...req,evidence_csv,baseline_ref:'opening-bank-2026'};
}
for(const code of codes)test(code+' statement to controlled journal and approval',async()=>{
 const request=fixture(code),store=new InMemoryPackStore();
 const opened=await createPack(store,{company_id:'tenant',organization_id:'firm',actor:{user_id:'owner'},request});
 const {balance,pack}=opened.result;
 assert.deepEqual(balance.holds,[]);
 assert.equal(balance.taxReviewed,true);
 assert.ok(balance.tax_review.length);
 assert.equal(readPackInput((await store.get(opened.record.pack_id))!.input).csv_text,request.csv_text);
 assert.throws(()=>approvedJournal(opened));
 const sign=(id:string)=>signOffPack(store,opened.record.pack_id,'tenant',{user_id:id},{pack_hash:pack.pack_hash,accept_open_items:true,note:'Evidence reviewed in fixture'},true);
 await assert.rejects(sign('owner'),/separate approver/);
 const signed=await sign('approver');
 const rows=approvedJournal(signed).split('\r\n').slice(1).map(r=>r.replaceAll('"','').split(','));
 assert.equal(rows.length,10);
 for(const cur of [request.currency,rows[8][2]]){
  assert.equal(rows.filter(r=>r[2]===cur).reduce((n,r)=>n+BigInt(r[4])-BigInt(r[5]),BigInt(0)),BigInt(0));
 }
 assert.equal(rows.reduce((n,r)=>n+BigInt(r[7])-BigInt(r[8]),BigInt(0)),BigInt(0));
 assert.equal(balance.translated_minor['Gateway fees'],'-450');
 for(const csv of ['',request.evidence_csv.replace('9400','9401'),request.evidence_csv.replace('9400,1','9400,2'),request.evidence_csv.replace(/fx,.*\n/,''),request.evidence_csv.replace('-150','-151')])
  assert.equal(prepareStatementReview({...request,evidence_csv:csv}).balance.proposed_csv,'');
});
for(const state of Object.keys(states))test('US '+state+' requires dated local evidence',()=>{
 const req={...fixture('US'),state,local_evidence:local(state)};
 const r=prepareStatementReview(req).balance;
 assert.ok(r.balanced&&r.taxReviewed);
 assert.ok(r.sources[0].startsWith('https://'));
 for(const field of Object.keys(req.local_evidence)){
  const check=prepareStatementReview({...req,local_evidence:{...req.local_evidence,[field]:''}}).balance;
  assert.equal(check.taxReviewed,false);assert.equal(check.proposed_csv,r.proposed_csv);
 }
});
test('market dates, duplicate allocation and state coverage',()=>{
 assert.equal(Object.keys(states).length,51);
 assert.deepEqual(Object.keys(states).filter(k=>states[k].rate===null),['AK','DE','MT','NH','OR']);
 assert.equal(standardVatRate('CH','2023-12-31'),null);
 assert.equal(standardVatRate('CH','2024-01-01'),8.1);
 assert.equal(standardVatRate('GB','2011-01-04'),20);
 const t=parseBankStatementCsv(fixture('US').csv_text).transactions[0];
 const l={date:t.date,currency:t.currency,amount_cents:t.amount_cents,ledger_id:'one'};
 assert.equal(unreconciledIds([t,{...t,transaction_id:'second'}],[l]).length,2);
 assert.equal(ledgerOnlyLines([t],[l,{...l,ledger_id:'two'}]).length,2);
});
test('payroll, transfer pair, tax and documented rounding without plugs',()=>{
 const tx=parseBankStatementCsv(['date,amount,currency,description',...['-100.00','100.00','-7.00','-1.00','0.01'].map(v=>date+','+v+',EUR,Fixture')].join('\n')).transactions;
 const body=[evidenceHeader,'statement,,EUR,1000,201,5,proof,'+end+',,',...tx.map((t,i)=>[['transfer','transfer','payroll','tax','rounding'][i],t.transaction_id,'EUR',t.amount_cents,'','',['pair:a','pair:b','payroll-ref','tax-ref','rounding-ref'][i],date,'',''].join(','))].join('\n');
 const run=(csv:string)=>balanceReview(tx,'DE','EUR',{start:'2026-10-01',end},csv,'',0,'memo',null);
 assert.deepEqual(run(body).holds,[]);
 assert.equal(run(body.replace('pair:b','else:b')).balanced,false);
 assert.equal(run(body.replace('payroll-ref','')).balanced,false);
});

test('hold overprecision, mismatched controls and first-row currency labels',()=>{
 const req=fixture('CH');
 for(const patch of [{opening_balance:'2',closing_balance:'95'},{csv_text:req.csv_text.replace('93.00','93.0001')}]){
  assert.equal(prepareStatementReview({...req,...patch}).balance.balanced,false);
 }
 const csv_text=['date,amount,currency,counterparty,description','2026-10-12,-1.00,USD,LHV,bank fee','2026-10-13,-2.00,CHF,LHV,bank fee'].join('\n');
 const r=prepareStatementReview({...req,csv_text,evidence_csv:''});
 assert.equal(r.pack.category_totals.length,2);
 assert.match(r.markdown,/Money in: 0.00 CHF/);
 assert.equal(r.balance.balanced,false);
});

test('ledger ambiguity and foreign rounding prevent approval without changing original inputs',()=>{
 const req=fixture('US');
 const tx=parseBankStatementCsv(req.csv_text).transactions;
 const lines=tx.map((t,i)=>({date:t.date,amount_cents:t.amount_cents,currency:t.currency,ledger_id:'ledger-'+i}));
 assert.equal(prepareStatementReview(req,1,{ledger_lines:lines}).balance.balanced,true);
 const extra=[...lines,{...lines[0],ledger_id:'duplicate'}];
 assert.equal(prepareStatementReview(req,1,{ledger_lines:extra}).balance.balanced,false);
 const [a,b]=prepareStatementReview(req).balance.links;
 const replacement=['fee,'+b.id+',EUR,-1,,,small-a,2026-10-12,,','fee,'+b.id+',EUR,-99,,,small-b,2026-10-12,,'].join('\n');
 const changed=req.evidence_csv.replace(/fee,tx_[a-z0-9]+,EUR,-100.*$/,replacement);
 assert.match(prepareStatementReview({...req,evidence_csv:changed}).balance.holds.join(','),/rounding/);
 assert.equal(a.minor,9300);
});

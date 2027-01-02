import {test} from 'node:test';
import assert from 'node:assert/strict';
import {InMemoryPackStore} from '../lib/pack-store.ts';
import {createPack,getPack,signOffPack,approvedJournal} from '../lib/pack-lifecycle.ts';
import {scopedHeader} from '../lib/balance-control.ts';
import {prepareStatementReview} from '../lib/statement-prep.ts';
const d='2025-12-31',j='2026-01-31',f='2026-02-28',m='2026-03-31';
function input(end:string,baseline_ref='',amounts=[100,200],activity=false){
 const date=end.slice(0,8)+'01';
 const req={company_name:'Sample',jurisdiction:'DE',period_start:date,period_end:end,tax_decision:'memo-123',baseline_ref,
 csv_text:'account_id,statement_id,date,amount,currency,counterparty,description'+(activity?'\nwise,s0,'+date+',-1.00,EUR,Adobe,subscription':'')};
 const controls=amounts.map((a,i)=>['statement','','EUR',a,activity&&!i?a-100:a,activity&&!i?1:0,'bank'+i,end,'','',['wise','bank','new'][i],'s'+i].join(','));
 const alloc=activity?['expense,'+prepareStatementReview(req).balance.links[0].id+',EUR,-100,,,invoice-01,'+date+',,,wise,s0']:[];
 return {...req,evidence_csv:[scopedHeader,...controls,...alloc].join('\n')};
}
const create=(s:any,request:any,company_id='one')=>createPack(s,{company_id,organization_id:'org',actor:{user_id:'owner'},request});
const sign=(s:any,p:any)=>signOffPack(s,p.record.pack_id,p.record.company_id,{user_id:'reviewer'},{pack_hash:p.result.pack.pack_hash,accept_open_items:true,note:'Examined original evidence'},true);
test('December to January, February and March: zero activity, duplicate, reopen, stale exports and tenant isolation',async()=>{
 const s=new InMemoryPackStore();
 const dec=await sign(s,await create(s,input(d,'bank-open')));
 const jan=await sign(s,await create(s,input(j)));
 const feb=await sign(s,await create(s,input(f)));
 const mar=await sign(s,await create(s,input(m)));
 assert.ok(jan.record.close?.prior);assert.equal(mar.record.close?.accounts.length,2);
 assert.equal(approvedJournal(mar).trim().split('\n').length,1);
 await assert.rejects(create(s,input(m)),/Duplicate/);
 await assert.rejects(getPack(s,dec.record.pack_id,'two'),/not found/);
 await assert.rejects(sign(s,await create(s,input(f),'two')),/baseline/);
 await assert.rejects(create(s,{...input(f),period_start:'2026-02-02'}),/Overlapping/);
 await create(s,{...input(j),amendment_ref:'correction-1'});
 for(const p of [feb,mar]){
  const refreshed=await getPack(s,p.record.pack_id,'one');
  assert.ok(refreshed.continuity?.holds.length);assert.throws(()=>approvedJournal(refreshed));
 }
});
test('equal aggregate is insufficient, missing calendar month, expired predecessor and documented rebase',async()=>{
 const s=new InMemoryPackStore(),jan=await sign(s,await create(s,input(j,'bank-open')));
 const bad=await create(s,input(f,'',[99,201]));
 assert.equal(bad.continuity?.holds.length,2);
 await assert.rejects(sign(s,bad),/Opening differs/);
 const feb=await sign(s,await create(s,input(f)));
 const r=jan.record;
 await s.update({...r,expires_at:1},r.revision);
 const stale=await getPack(s,feb.record.pack_id,'one');
 assert.throws(()=>approvedJournal(stale));
 await sign(s,await create(s,input(f,'external-2026')));
 const gap=await create(s,input('2026-05-31'));
 await assert.rejects(sign(s,gap),/baseline/);
});
test('new account requires evidence and missing nonzero account cannot be closed',async()=>{
 const s=new InMemoryPackStore();
 await sign(s,await create(s,input(j,'opening')));
 await assert.rejects(sign(s,await create(s,input(f,'',[100]))),/close evidence/);
 await assert.rejects(sign(s,await create(s,input(f,'',[100,200,0]))),/open evidence/);
 await sign(s,await create(s,{...input(f,'',[100,200,0]),account_changes:'open EUR/new bank-1'}));
 await sign(s,await create(s,{...input(m),account_changes:'close EUR/new bank-2'}));
});
test('signed exceptions keep original references without generating a February posting',async()=>{
 const s=new InMemoryPackStore(),a=await create(s,input(j,'opening',[100,200],true));
 assert.deepEqual(a.result.balance.holds,[]);
 const signed=await sign(s,a);
 const b=await create(s,input(f,'',[0,200]));
 assert.ok(b.continuity?.carried.length);assert.equal(b.continuity!.carried[0].origin,signed.record.pack_id);
 assert.equal(b.result.balance.links.length,0);
});
import {HostPackStore} from '../lib/pack-store-host.ts';
import {archive,confirmArchive} from '../lib/customer-archive.ts';
import {cleanExpiredHostRows,documents} from '../lib/host-store.ts';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
test('Host store checks archive, retains only minimal signed checkpoint and links after January detail removal',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'close-drill-')),clock=Date.now;
 process.env.FINBUKS_PRIVATE_ROOT=dir;
 writeFileSync(join(dir,'key'),randomBytes(32),{mode:0o600});
 try{
  const now=Date.parse('2026-02-01T12:00:00Z'),march=Date.parse('2026-03-01T00:00:00Z');
  Date.now=()=>now;
  const store=new HostPackStore(),ctrl={version:1,holds:[],pendingExports:[],rotationDays:30,extensions:{}};
  const jan=await sign(store,await create(store,input(j,'bank-open')));
  const id=jan.record.pack_id;
  const saved=await archive(store,id,'one');
  assert.ok(saved.data.includes('csv_text'));
  await assert.rejects(archive(store,id,'different'));
  await assert.rejects(confirmArchive(store,id,'one','bad'));
  assert.equal(cleanExpiredHostRows(march,ctrl).packs,0);
  await confirmArchive(store,id,'one',saved.sha256);
  assert.equal(cleanExpiredHostRows(march-1,ctrl).packs,0);
  assert.equal(cleanExpiredHostRows(march,{...ctrl,holds:['court']}).packs,0);
  assert.equal(cleanExpiredHostRows(march,{...ctrl,pendingExports:['export']}).packs,0);
  assert.equal(cleanExpiredHostRows(march,{...ctrl,extensions:{[id]:march+1000}}).packs,0);
  assert.equal(cleanExpiredHostRows(march,ctrl).packs,1);
  assert.equal(await store.get(id),null);
  const point=documents().collection('finclose_prod_close_points').doc(id);
  assert.doesNotMatch(JSON.stringify((await point.get()).data()),/csv_text|bank-open|Examined original|counterparty|statement_id|opening|evidence_csv/);
  Date.now=()=>march;
  const feb=await sign(store,await create(store,input(f)));
  assert.equal(feb.continuity?.holds.length,0);
  assert.ok(feb.record.close?.prior);
  await assert.rejects(create(store,input(j,'bank-open')),/fresh balanced/);
  cleanExpiredHostRows(now+365*86400000,ctrl);
  assert.equal((await point.get()).exists,false);
  assert.ok((await getPack(store,feb.record.pack_id,'one')).continuity?.holds.length);
 }finally{Date.now=clock;if(process.platform!=='win32')rmSync(dir,{recursive:true,force:true})}
});

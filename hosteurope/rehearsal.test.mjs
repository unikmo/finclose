import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {manifest,restoreBundle,exportBundle,quarantine} from './rehearsal.mjs';
import {openVault} from './vault.mjs';
import {feed} from './fx.mjs';
import {liability} from './review.mjs';
test('isolated encrypted round trip, cross-tenant denial and fail-closed scanner',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'fbrehearse-')),key=randomBytes(32);
 const v=openVault(join(dir,'original'),key);
 t.after(()=>{v.close();rmSync(dir,{recursive:true,force:true})});
 const [a,b]=await Promise.all(['a','b'].map(x=>v.auth('register',x+'@example.invalid','synthetic-password-123','local')));
 const rows=['auth','company','membership','pack','job','file'].map(kind=>({
  kind,id:'synthetic-'+kind,owner:'synthetic-auth',company:'synthetic-company',tenant:v.scope(a),value:'synthetic-record'}));
 const m=manifest(rows);
 assert.throws(()=>restoreBundle(v,b,rows,m));
 assert.throws(()=>restoreBundle(v,a,rows.slice(1),m));
 assert.throws(()=>restoreBundle(v,a,rows.toReversed(),m));
 const id=restoreBundle(v,a,rows,m);
 assert.throws(()=>restoreBundle(v,a,rows,m));
 assert.throws(()=>exportBundle(v,b,id));
 const bytes=Buffer.from('sample');
 await assert.rejects(quarantine(v,a,bytes,async()=>{throw Error('unavailable')}));
 assert.deepEqual(v.list(a,'pack'),[]);
 assert.deepEqual(await quarantine(v,a,bytes,async buf=>assert.deepEqual(buf,bytes)),bytes);
 mkdirSync(join(dir,'restore'),{mode:0o700});
 await v.backupTo(join(dir,'restore','private.sqlite'));
 const restored=openVault(join(dir,'restore'),key);
 try{assert.deepEqual(exportBundle(restored,a,id),rows);assert.throws(()=>exportBundle(restored,b,id))}finally{restored.close()}
});
test('official dated observations, inverse, cache and missing days',async()=>{
 const date='2025-06-03';let calls=0;
 const f=feed(':memory:',async url=>{
  calls++;
  return new Response(url.includes('nbg.gov.ge')?JSON.stringify([{date,currencies:[{validFromDate:date,code:'USD',quantity:10,rate:27.328}]}]):
   'KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE,OBS_STATUS,OBS_CONF\nEXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2025-06-03,1.25,A,F');
 });
 try{
  for(let i=0;i<2;i++)assert.equal((await f.lookup(date,'USD','EUR')).rate,'0.800000000000');
  assert.equal(calls,1);
  assert.equal((await f.lookup(date,'USD','GEL')).rate,'2.732800000000');
  await assert.rejects(f.lookup('2025-06-04','USD','GEL'));
  await assert.rejects(f.lookup('2025-06-04','USD','EUR'));
  await assert.rejects(f.lookup(date,'GBP','USD'));
 }finally{f.close()}
});
test('MA and MI narrow goods comparison; missing nexus and historical dates stop',()=>{
 for(const [market,collected] of [['MA',625],['MI',600]]){
  const sale={id:'abc',currency:'USD',invoice:'inv',net:10000,collected,date:'2025-01-01',domestic:true,registered:true,decision:'doc',nexus:'confirmed',marketplace:false,category:'standard-retail-goods',localBps:0,localSource:'doc'};
  const run=x=>liability({market,period:x.date.slice(0,7),sales:[x],remittances:[]}).expected;
  assert.equal(run(sale),collected);
  for(const change of [{date:'1990-01-01'},{localBps:100},{nexus:null},{net:99}])assert.equal(run({...sale,...change}),null);
 }
});

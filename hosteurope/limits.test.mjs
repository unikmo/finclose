import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {documents,cleanExpiredHostRows,bucket,sessionStart} from '../lib/host-store.ts';
test('cumulative host and company budgets, paired expiry, revocation and safe cleanup',async()=>{
 const root=mkdtempSync(join(tmpdir(),'fb-limits-'));
 writeFileSync(join(root,'key'),randomBytes(32),{mode:0o600});
 Object.assign(process.env,{FINBUKS_PRIVATE_ROOT:root,FINBUKS_STORE_BYTES:'6000',FINBUKS_COMPANY_BYTES:'1000'});
 const db=documents(),group=db.collection('review');
 const item={company_id:'a',data:'x'.repeat(520)};
 await group.doc('one').set(item);
 await assert.rejects(group.doc('two').set(item),{status:413});
 assert.equal((await group.doc('two').get()).exists,false);
 await group.doc('two').set({...item,company_id:'b'});
 await group.doc('two').set({...item,company_id:'b'});
 await assert.rejects(bucket.file('test/over').save(Buffer.alloc(4500)),{status:413});
 assert.equal((await bucket.file('test/over').exists())[0],false);
 const limits=db.collection('finclose_prod_rate_limits');
 await limits.doc('old').set({expires_at:1});
 const p=db.collection('finclose_prod_review_packs'),i=db.collection('finclose_prod_review_pack_inputs');
 for(const id of ['expired','keep','mismatch']){
  const v={pack_id:id,company_id:'c',expires_at:id==='keep'?Date.now()+864000000:1};
  await p.doc(id).set(v);await i.doc(id).set({...v,company_id:id==='mismatch'?'d':'c'});
 }
 sessionStart('synthetic','synthetic');
 const now=Date.now()+86400000;
 assert.deepEqual(cleanExpiredHostRows(now),{sessions:1,limits:1,packs:1});
 assert.deepEqual(cleanExpiredHostRows(now),{sessions:0,limits:0,packs:0});
 for(const group of [p,i])for(const id of ['expired','keep','mismatch'])
   assert.equal((await group.doc(id).get()).exists,id!=='expired');
});

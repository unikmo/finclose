import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {documents,cleanExpiredHostRows,tree,csvWorkspace} from '../lib/host-store.ts';
test('holds, pending exports, extension and exact policy boundaries',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'retention-case-'));
 process.env.FINBUKS_PRIVATE_ROOT=dir;
 writeFileSync(join(dir,'key'),randomBytes(32),{mode:0o600});
 const now=Date.now(),day=86400000;
 const ctrl={version:1,holds:[],pendingExports:[],rotationDays:30,extensions:{extended:now+day}};
 const db=documents(),packs=db.collection('finclose_prod_review_packs'),inputs=db.collection('finclose_prod_review_pack_inputs');
 for(const id of ['draft','extended','signed','signedEarly','young']){
  const row={pack_id:id,company_id:'one',expires_at:now,created_at:now-90*day+Number(id==='young'),status:id.startsWith('signed')?'SIGNED_OFF':'OPEN',signoff:{at:now-365*day+Number(id==='signedEarly')}};
  await packs.doc(id).set(row);await inputs.doc(id).set({...row,input:{evidence_csv:'synthetic'}});
 }
 const uid='a'.repeat(36),other='b'.repeat(36);
 const a=csvWorkspace(uid);
 assert.equal(a,csvWorkspace(uid));
 assert.notEqual(a,csvWorkspace(other));
 await tree.ref('finclose_lab_users/workspace').set({user_id:uid,status:'CLOSED',closed_at:now-30*day,export_completed_at:now});
 for(const group of [packs,inputs])await group.doc('legacy').set({pack_id:'legacy',company_id:'one',period:{end:'2023-01-31'},expires_at:now+day*30,created_at:now-day*100,status:'OPEN'});
 const user={status:'CLOSED',closed_at:now-30*day,export_completed_at:now-1};
 await tree.ref('finclose_lab_users').update({one:{...user,user_id:'a'},two:{...user,user_id:'b',closed_at:user.closed_at+1},three:{...user,user_id:'c',export_completed_at:null},four:{...user,user_id:'d'}});
 await tree.ref('finclose_user_organizations/d').set({org:{}});
 await tree.ref('finclose_audit_events').set({past:{created_at:now-365*day},keep:{created_at:now-365*day+1}});
 assert.throws(()=>cleanExpiredHostRows(now,{...ctrl,version:99}));
 for(const k of ['holds','pendingExports']){
  assert.equal(cleanExpiredHostRows(now,{...ctrl,[k]:['case']}).packs,0);
  assert.ok((await tree.ref('finclose_lab_users/one').once('value')).exists());
 }
 assert.equal(cleanExpiredHostRows(now,ctrl).packs,2);
 for(const id of ['extended','signedEarly','young'])assert.ok((await packs.doc(id).get()).exists);
 for(const id of ['draft','signed'])assert.ok(!(await inputs.doc(id).get()).exists);
 assert.deepEqual(Object.keys((await tree.ref('finclose_lab_users').once('value')).val()).sort(),['four','three','two']);
 assert.deepEqual(Object.keys((await tree.ref('finclose_audit_events').once('value')).val()),['keep']);
 assert.equal((await tree.ref('finclose_company_ownership/'+a).once('value')).exists(),false);
 assert.ok((await tree.ref('finclose_company_ownership/csv_'+other).once('value')).exists());
 assert.equal(cleanExpiredHostRows(now,ctrl).packs,0);
 assert.equal(cleanExpiredHostRows(now+day,ctrl).packs,3);
 assert.ok((await packs.doc('legacy').get()).exists);
 if(process.platform!=='win32')rmSync(dir,{recursive:true,force:true});
});

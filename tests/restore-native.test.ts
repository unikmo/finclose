import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,copyFileSync,mkdirSync,existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
test('offline restore uses app storage, rejects tampering and foreign documents, keeps users disabled',async()=>{
 const tmp=mkdtempSync(join(tmpdir(),'restore-'));
 const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
 const data={accounts:[{uid:'original1',email:'first@example.invalid',name:'Synthetic'},{uid:'original2',email:'second@example.invalid',name:'Synthetic'}],
 tree:[{table:'finclose_companies',id:'company1',data:{owner_user_id:'original1'}}],
 documents:[{collection:'finclose_prod_documents',id:'doc1',data:{owner_user_id:'original1',company_id:'company1',storage_path:'company1/invoice',sha256:digest('bytes')}}],
 files:[{path:'company1/invoice',base64:Buffer.from('bytes').toString('base64')}]};
 const manifest=join(tmp,'manifest.json'),source=join(tmp,'bundle.json');
 const run=(dir:string)=>spawnSync(process.execPath,['--experimental-strip-types','tests/offline/restore.mjs',source,manifest,join(tmp,dir)],{encoding:'utf8'});
 function save(){
  const text=JSON.stringify(data);
  writeFileSync(source,text);
  writeFileSync(manifest,JSON.stringify({sha256:digest(text),accounts:2,tree:1,documents:1,files:1}));
 }
 save();const restored=run('candidate');assert.equal(restored.status,0,restored.stderr);
 assert.notEqual(run('candidate').status,0);
 writeFileSync(source,'{}');assert.notEqual(run('tamper').status,0);
 data.documents[0].data.owner_user_id='original2';save();
 assert.notEqual(run('foreign').status,0);assert.ok(!existsSync(join(tmp,'foreign')));
 const copy=join(tmp,'recovery');mkdirSync(copy,{mode:0o700});
 for(const file of ['key','application.sqlite'])copyFileSync(join(tmp,'candidate',file),join(copy,file));
 process.env.FINBUKS_PRIVATE_ROOT=copy;
 const {tree,bucket,documents}=await import('../lib/host-store.ts');
 const owner=(await tree.ref('finclose_lab_users/'+digest('first@example.invalid')).once('value')).val();
 assert.equal(owner.user_id,'original1');assert.equal(owner.status,'MIGRATION_HOLD');
 assert.equal((await bucket.file('company1/invoice').download())[0].toString(),'bytes');
 assert.equal((await documents().collection('finclose_prod_documents').doc('doc1').get()).data().owner_user_id,owner.user_id);
 assert.ok(!readFileSync(join(copy,'application.sqlite')).includes('first@example.invalid'));
});

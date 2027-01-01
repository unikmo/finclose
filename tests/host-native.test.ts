import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {NextRequest} from 'next/server';
import {setMailTransportForTests} from '../lib/mailer.ts';
import {documents,bucket,tree} from '../lib/host-store.ts';
import {registerLabAccount,loginLabAccount,accountResponse,currentUser,logoutResponse} from '../lib/lab-auth.ts';
import {requestPasswordReset} from '../lib/managed-auth.ts';
import {consumeVerification} from '../lib/email-verification.ts';
import {activateVerifiedAccount} from '../lib/account-activation.ts';
import {authoriseIdentity,documentStore,packStore} from '../lib/pack-route-support.ts';
import {POST as prepare} from '../app/api/review-pack/route.ts';
test('runtime and resolved packages cannot import cloud SDKs or contact the old backend',()=>{
 for(const root of ['app','lib']){
  for(const path of readdirSync(root,{recursive:true,encoding:'utf8'})){
   if(!/\.[cm]?[jt]sx?$/.test(path))continue;
   const source=readFileSync(join(root,path),'utf8');
   assert.doesNotMatch(source,/(?:from\s+|(?:import|require)\s*\(\s*)['"](?:@?firebase|firebase-admin)(?:\/|['"])|googleapis\.com|firebaseio\.com|firebasedatabase\.app|firebaseapp\.com|process\.env\.FIREBASE/i,path);
  }
 }
 for(const key of Object.keys(JSON.parse(readFileSync('package-lock.json','utf8')).packages))
  assert.doesNotMatch(key,/node_modules\/@?firebase(?:\/|-|$)/);
});
test('account, local database, tenant scoping, review, reset and revocation',async()=>{
 const root=mkdtempSync(join(tmpdir(),'native-'));
 process.env.FINBUKS_PRIVATE_ROOT=root;process.env.FINCLOSE_RUNTIME_MODE='LAB';
 writeFileSync(join(root,'key'),randomBytes(32),{mode:0o600});
 const messages:string[]=[];
 setMailTransportForTests({send:async m=>{messages.push(m.text)}});
 const email='native@example.invalid',password=randomBytes(24).toString('hex');
 const user=await registerLabAccount({email,name:'Synthetic owner',password});
 await assert.rejects(loginLabAccount({email,password}));
 const token=messages.find(m=>m.includes('verify-email'))!.match(/token=([\w-]+)/)![1];
 const record=await consumeVerification({email,token});
 await activateVerifiedAccount(record);
 await assert.rejects(consumeVerification({email,token}));
 const active=await loginLabAccount({email,password});
 const cookie=accountResponse(active).headers.get('set-cookie')!.split(';')[0];
 const request=new NextRequest('https://finbuks.com/api/account/session',{headers:{cookie}});
 assert.equal(currentUser(request)?.user_id,user.user_id);
 const scope=async(id:string)=>authoriseIdentity({kind:'customer',user:{...active,user_id:id,email_verified:true,auth_mode:'LAB_ACCOUNT_SESSION'}},'one','ACCOUNTANT');
 const a=await scope(user.user_id),b=await scope('other');
 assert.notEqual(a.company_id,b.company_id);
 const docs=await documentStore();
 assert.equal(docs.constructor.name,'HostDocumentStore');
 assert.equal((await packStore()).constructor.name,'FirestorePackStore');
 const db=documents();
 const doc=db.collection('test').doc('sample');
 await doc.create({tenant:a.company_id});
 await assert.rejects(doc.create({tenant:b.company_id}));
 assert.equal((await db.collection('test').where('tenant','==',b.company_id).get()).size,0);
 await assert.rejects(db.runTransaction(async tx=>{tx.update(doc,{tenant:b.company_id});throw Error('rollback')}));
 assert.equal((await doc.get()).data().tenant,a.company_id);
 const file=bucket.file('sample/a');
 await file.save(Buffer.from('private-synthetic-data'));
 assert.equal((await file.download())[0].toString(),'private-synthetic-data');
 assert.throws(()=>bucket.file('../test'));
 assert.throws(()=>tree.ref('x/__proto__/y'));
 const response=await prepare(new NextRequest('https://finbuks.com/api/review-pack',{method:'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify({company_name:'SYNTHETIC',jurisdiction:'GENERIC',period_start:'2025-06-01',period_end:'2025-06-30',csv_text:'date,amount,currency,counterparty,description\n2025-06-03,100.00,EUR,SYNTHETIC,sale\n'})}));
 assert.equal(response.status,200);
 assert.ok((await response.json()).entries_csv);
 await requestPasswordReset({email});
 const reset=messages.find(m=>m.includes('reset-password#'))!.split('#')[1];
 const next={email,token:reset,password:randomBytes(24).toString('hex')};
 await requestPasswordReset(next);
 await assert.rejects(requestPasswordReset(next));
 assert.equal(currentUser(request),null);
 await assert.rejects(loginLabAccount({email,password}));
 const login=await loginLabAccount(next);
 const req=new NextRequest('https://finbuks.com',{headers:{cookie:accountResponse(login).headers.get('set-cookie')!.split(';')[0]}});
 assert.ok(currentUser(req));logoutResponse(req);assert.equal(currentUser(req),null);
 const dbBytes=readFileSync(join(root,'application.sqlite'));
 for(const text of [email,password,'private-synthetic-data'])assert.equal(dbBytes.includes(text),false);
 setMailTransportForTests(null);
});

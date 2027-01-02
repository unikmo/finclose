import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign,createHash} from 'node:crypto';
import {readdirSync,readFileSync} from 'node:fs';
import {checks,verifyEvidence,configDigest} from '../lib/production-certificate.ts';
import {FINCLOSE_RELEASE_VERSION} from '../lib/release-version.ts';
import {productionGuard,validPayload} from '../lib/production-guard.ts';
import {runtimeReadiness} from '../lib/runtime-mode.ts';

test('ephemeral evidence fixture is bound to revision, policy, config, key, signature, time and every report',()=>{
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const pem=publicKey.export({type:'spki',format:'pem'}) as Buffer;
 const hash=(b:string|Buffer)=>createHash('sha256').update(b).digest('hex');
 const expected={revision:'a'.repeat(40),config:configDigest({}),keyId:hash('key'),policy:hash('policy')};
 const now=Date.now(),reports:Record<string,string>={},files:Record<string,Buffer>={};
 const cert={...expected,scope:'HOST_EUROPE_CSV_V1',version:FINCLOSE_RELEASE_VERSION,issued:now,expires:now+1000,reports,backupSha256:hash('backup')};
 for(const check of checks){
  files[check]=Buffer.from(JSON.stringify({...expected,check,result:'PASS',sourceHash:hash(check),checked:now,
   backupSha256:hash('backup'),integrity:'ok',originalHash:hash('data'),restoredHash:hash('data'),
   verificationDelivered:true,resetDelivered:true,replayRejected:true,revoked:true,active:true,persistent:true,
   syntheticCleanupPassed:true,reviewer:'test-a',operator:'test-b',owner:'test-c',decision:'RELEASE_CSV_ONLY'}));
  reports[check]=hash(files[check]);
 }
 const raw=Buffer.from(JSON.stringify(cert)),sig=sign(null,raw,privateKey);
 const run=(ctx=expected,time=now,signature=sig)=>verifyEvidence(raw,signature,pem,ctx,n=>files[n],time);
 assert.ok(run());
 assert.ok(!run(expected,now+1000));assert.ok(!run(expected,now-1));assert.ok(!run(expected,now,Buffer.alloc(64)));
 for(const k of Object.keys(expected))assert.ok(!run({...expected,[k]:hash('different')}));
 for(const k of checks){const b=files[k];files[k]=Buffer.from('{}');assert.ok(!run());files[k]=b}
 assert.notEqual(configDigest({}),configDigest({FINCLOSE_PACK_RETENTION_DAYS:'1'}));
});
test('all routes have server-side guards or permanent retirement',()=>{
 for(const file of readdirSync('app/api',{recursive:true,encoding:'utf8'}).filter(f=>f.endsWith('route.ts'))){
  const s=readFileSync('app/api/'+file,'utf8');
  if(file.includes('firebase-session')){assert.match(s,/status:410/);continue}
  const handlers=s.match(/(?:export async function (?:GET|POST|PUT|DELETE)|async function handle)\(/g)||[];
  assert.ok(handlers.length>0,file);
  assert.equal(s.split('if(denied)return denied;').length-1,handlers.length,file);
 }
});
test('no configuration-only release or indirect upload routes',async()=>{
 process.env.FINCLOSE_RUNTIME_MODE='PRODUCTION';process.env.FINCLOSE_PRODUCTION_RELEASE_GATE='APPROVED';
 assert.equal(runtimeReadiness().real_data_allowed_by_config,false);
 for(const r of ['[...path]','review-packs/documents','statement-text','payments','upload','unknown'])
  assert.equal((await productionGuard(r,new Request('https://finbuks.com/api/review-pack')))?.status,403);
 assert.equal((await productionGuard('account/login',new Request('https://finbuks.com/api/account/login')))?.status,503);
});
test('strict body schema forbids side channels for attachments',()=>{
 const csv_text='date,amount,currency\n2027-01-01,1.00,EUR';
 assert.ok(validPayload('review-pack',{csv_text}));
 for(const k of ['attachment','document_ids','file','path','image','base64','payment'])
  assert.ok(!validPayload('review-packs',{csv_text,[k]:'x'}));
 assert.ok(!validPayload('review-pack',{csv_text,local_evidence:{attachment:'x'}}));
 assert.ok(!validPayload('review-pack',{csv_text:'JVBERi0x'}));
 assert.throws(()=>validPayload('review-pack',{csv_text:'%PDF-1'}));
 assert.ok(!validPayload('review-packs/[packId]',{document_ids:['x']}));
});

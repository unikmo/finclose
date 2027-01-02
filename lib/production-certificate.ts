import {legalIdentityCheck} from './legal-config';
import {createHash,createPublicKey,verify} from 'node:crypto';
import {lstatSync,readFileSync} from 'node:fs';
import {FINCLOSE_RELEASE_VERSION,releaseSourceSha} from './release-version';
import {retentionPolicy} from './retention';

export const checks=['backup','restore','encryption','authentication','tenantIsolation','quotas','rateLimits','mailRecovery','retentionTimer','policyReview','csvOnly','releaseDecision'] as const;
const digest=(b:Buffer|string)=>createHash('sha256').update(b).digest('hex');
const hex=/^[a-f0-9]{64}$/;
const day=86400000;
export function configDigest(env:NodeJS.ProcessEnv){
 const keys=Object.keys(env).filter(k=>/^(FINBUKS_|FINCLOSE_|SMTP_|MAIL_|NEXT_PUBLIC_|APP_BASE_URL$|NODE_ENV$)/.test(k)).sort();
 return digest(JSON.stringify([keys.map(k=>[k,env[k]]),retentionPolicy(env)]));
}

// No private signing key or certificate writer in the web process.
export function verifyEvidence(raw:Buffer,sig:Buffer,pem:Buffer,expected:{revision:string,config:string,keyId:string,policy:string},artifact:(name:string)=>Buffer,now:number){
 try{
  const key=createPublicKey(pem);
  if(key.asymmetricKeyType!=='ed25519'||!verify(null,raw,key,sig))return false;
  const c=JSON.parse(raw.toString());
  if(!/^[a-f0-9]{40}$/.test(expected.revision)||c.scope!=='HOST_EUROPE_CSV_V1'||c.version!==FINCLOSE_RELEASE_VERSION||
    Object.entries(expected).some(([k,v])=>c[k]!==v||(k!=='revision'&&!hex.test(v))))return false;
  if(!Number.isSafeInteger(c.issued)||!Number.isSafeInteger(c.expires)||c.issued>now||now>=c.expires||c.expires-c.issued>7*day)return false;
  const seen=new Set<string>();
  for(const name of checks){
   const data=artifact(name),hash=digest(data);
   if(seen.has(hash)||hash!==c.reports[name])return false;
   seen.add(hash);
   const r=JSON.parse(data.toString());
   if(r.check!==name||r.result!=='PASS'||r.revision!==c.revision||r.config!==c.config||r.keyId!==c.keyId||r.policy!==c.policy||
      !Number.isSafeInteger(r.checked)||r.checked>c.issued||now-r.checked>7*day||typeof r.sourceHash!=='string'||!hex.test(r.sourceHash))return false;
   if(name==='backup'&&r.sourceHash!==c.backupSha256)return false;
   if(name==='restore'&&(r.backupSha256!==c.backupSha256||r.integrity!=='ok'||!hex.test(String(r.originalHash))||r.originalHash!==r.restoredHash))return false;
   if(name==='mailRecovery'&&!(r.verificationDelivered===true&&r.resetDelivered===true&&r.replayRejected===true&&r.revoked===true))return false;
   if(name==='retentionTimer'&&!(r.active===true&&r.persistent===true&&r.syntheticCleanupPassed===true))return false;
   if(name==='policyReview'&&(!r.reviewer||!r.operator||r.reviewer===r.operator))return false;
   if(name==='releaseDecision'&&(r.decision!=='RELEASE_CSV_ONLY'||!r.owner))return false;
  }
  return true;
 }catch{return false}
}

export function productionCertified(){
 try{
  if(!legalIdentityCheck().ok)return false;
  const env=process.env,root='/var/lib/finbuks',dir='/etc/finbuks';
  if(process.platform!=='linux'||!process.getuid?.()||env.NODE_ENV!=='production'||env.FINCLOSE_RUNTIME_MODE!=='PRODUCTION'||
    env.FINBUKS_PRIVATE_ROOT!==root||env.FINBUKS_INTAKE!=='CSV_ONLY'||env.FINCLOSE_UPLOAD_QUARANTINE_MODE!=='BLOCK'||
    env.FINCLOSE_STATEMENT_PREP_ENABLED!=='true'||env.MAIL_TRANSPORT!=='smtp'||env.SMTP_SECURE!=='true'||!env.SMTP_PASS||
    !env.SMTP_HOST||!env.SMTP_USER||env.VERCEL_GIT_COMMIT_SHA||env.FINCLOSE_RELEASE_SOURCE_SHA!==releaseSourceSha())return false;
  for(const path of ['/etc',dir,dir+'/evidence']){
   const st=lstatSync(path);
   if(!st.isDirectory()||st.uid!==0||(st.mode&0o022))return false;
  }
  const read=(name:string)=>{
   const path=dir+'/'+name,st=lstatSync(path);
   if(!st.isFile()||st.uid!==0||st.nlink!==1||(st.mode&0o027)||!st.size||st.size>65536)throw Error('unsafe evidence');
   return readFileSync(path);
  };
  for(const path of [root,root+'/key',root+'/application.sqlite']){
   const st=lstatSync(path);
   if(st.uid!==process.getuid()||(st.mode&0o077)||(path===root?!st.isDirectory():!st.isFile()||st.nlink!==1||!st.size))return false;
  }
  const secret=readFileSync(root+'/key');
  if(secret.length!==32)return false;
  const bytes=read('retention-policy.json'),policy=digest(bytes);
  const rules=JSON.parse(bytes.toString());
  if(rules.version!==2||rules.detailMonthsUTC!==2||rules.checkpointDays!==365||rules.draftMaxDays!==90||rules.closedDays!==30||rules.auditDays!==365||rules.backupDays!==30)return false;
  const current=retentionPolicy();
  if(current.open_pack_days!==90||current.signed_off_pack_days!==365||current.document_days!==90)return false;
  if(read('retention-approved').toString().trim()!==policy)return false;
  return verifyEvidence(read('certificate.json'),read('certificate.sig'),read('release.pub'),
    {revision:releaseSourceSha(),config:configDigest(env),keyId:digest(secret),policy},
    name=>read('evidence/'+name+'.json'),Date.now());
 }catch{return false}
}

import {createHash} from 'node:crypto';
import type {PackRecord,PackStore} from './pack-store';
import type {StatementPrepRequest,StatementPrepResult} from './statement-prep';

type Item={origin:string,id:string,code:string,status:'OPEN'};
type Account={key:string,statement:string,opening:string,closing:string,count:string};
export type ClosePoint={
 source:string,accounts:Account[],prior:string|null,baseline:string,changes:string[],items:Item[],verified:boolean
};
export type Continuity={prior:string|null,baseline:string,holds:string[],carried:Item[]};
const digest=(data:unknown)=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
const fail=(message:string):never=>{throw Object.assign(Error(message),{status:409})};
const previous=(start:string)=>new Date(Date.parse(start)-86400000).toISOString().slice(0,10);
const same=(a:PackRecord,b:PackRecord)=>a.period.start===b.period.start&&a.period.end===b.period.end;
const overlaps=(a:PackRecord,b:PackRecord)=>a.period.start<=b.period.end&&a.period.end>=b.period.start;
export const identity=(r:PackRecord)=>r.compact||digest([r.company_id,r.organization_id,r.pack_id,r.revision,r.signoff?.pack_hash,r.close]);
const safe=/^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{3,119}$/;
const scope=(r:PackRecord,rows:PackRecord[])=>rows.filter(x=>x.company_id===r.company_id&&x.organization_id===r.organization_id);
function tip(rows:PackRecord[],end:string){
 const matches=rows.filter(x=>x.period.end===end&&x.status!=='SUPERSEDED');
 return matches.length===1&&matches[0].status==='SIGNED_OFF'&&matches[0].close?.verified?matches[0]:null;
}
function accounts(result:StatementPrepResult){
 return result.balance.controls.map(c=>({key:c.currency+'/'+(c.account||'@single'),statement:c.statement||c.reference,
  opening:c.minor,closing:c.closing,count:c.count})).sort((a,b)=>a.key.localeCompare(b.key));
}
const fingerprint=(q:StatementPrepRequest)=>digest([q.csv_text,q.evidence_csv,q.period_start,q.period_end,q.jurisdiction]);
export function startClose(r:PackRecord,q:StatementPrepRequest,result:StatementPrepResult,all:PackRecord[]){
 if(all.some(x=>x.company_id===r.company_id&&x.organization_id!==r.organization_id))fail('Organization mismatch');
 const rows=scope(r,all).filter(x=>x.expires_at>Date.now());
 if(rows.some(x=>overlaps(x,r)&&!same(x,r)))fail('Overlapping accounting period');
 if(!r.period.start.endsWith('-01')||r.period.start.slice(0,7)!==r.period.end.slice(0,7)||
    new Date(Date.parse(r.period.end)+86400000).getUTCDate()!==1)fail('A controlled close requires one complete calendar month');
 const p=tip(rows,previous(r.period.start)),prior=p?identity(p):null;
 const source=fingerprint(q);
 if(rows.some(x=>same(x,r)&&x.status==='SIGNED_OFF'&&!safe.test(String(q.amendment_ref||''))&&x.close?.prior===prior&&x.close.baseline===String(q.baseline_ref||'').trim()&&x.close.source!==source))fail('Supply an amendment reference before replacing a signed close');
 if(q.amendment_ref&&!safe.test(String(q.amendment_ref)))fail('Invalid amendment reference');
 if(rows.some(x=>x.compact&&same(x,r))&&(!safe.test(String(q.amendment_ref||''))||!result.balance.balanced))fail('Reopening an archived month requires fresh balanced source evidence and an amendment reference');
 const baseline=String(q.baseline_ref||'').trim();
 const changes=String(q.account_changes||'').split(';').map(x=>x.trim()).filter(Boolean);
 if(rows.some(x=>same(x,r)&&x.status!=='SUPERSEDED'&&x.close?.source===source&&x.close.prior===prior&&
   x.close.baseline===baseline&&JSON.stringify(changes)===JSON.stringify(x.close.changes)&&!safe.test(String(q.amendment_ref||''))))fail('Duplicate statement import. Supply an amendment reference to reopen.');
 r.close={source,accounts:accounts(result),prior,baseline,changes,items:[],verified:false};
}
function compare(old:Account[],point:ClosePoint,holds:string[]){
 const keys=new Set([...old,...point.accounts].map(a=>a.key));
 for(const key of keys){
  const a=old.find(x=>x.key===key),b=point.accounts.find(x=>x.key===key);
  if(a&&b){
   if(BigInt(a.closing)!==BigInt(b.opening))holds.push('Opening differs from previous close for '+key);
  }else{
   const action=a?'close':'open',prefix=action+' '+key+' ';
   if(!point.changes.some(s=>s.startsWith(prefix)&&safe.test(s.slice(prefix.length)))||
     (a&&BigInt(a.closing)!==BigInt(0)))holds.push('Supply '+action+' evidence for '+key+' and reconcile any remaining balance');
  }
 }
}
export async function continuity(store:PackStore,r:PackRecord,q:StatementPrepRequest,result:StatementPrepResult):Promise<Continuity>{
 const holds:string[]=[],carried:Item[]=[];
 const point=r.close;
 const answer={holds,carried,prior:point?.prior||null,baseline:point?.baseline||''};
 if(!point){holds.push('Missing close checkpoint. Import a documented baseline.');return answer}
 if(point.source!==fingerprint(q)||digest(point.accounts)!==digest(accounts(result)))holds.push('Statement fingerprint or controls changed');
 const now=Date.now(),rows=scope(r,await (store.history?.(r.company_id)??store.listByCompany(r.company_id))).filter(x=>x.expires_at>now);
 let current=r;
 for(let depth=0;depth<=rows.length;depth++){
  const c=current.close!;
  if(current.expires_at<=now||current.status==='SUPERSEDED'||rows.some(x=>x.pack_id!==current.pack_id&&overlaps(x,current)&&x.status!=='SUPERSEDED')){
   holds.push('Expired, overlapping or reopened close '+current.period.start);break;
  }
  const end=previous(current.period.start),p=tip(rows,end);
  if(!c.prior){
   if(rows.some(x=>x.period.end===end&&x.status!=='SUPERSEDED'))holds.push('Prior month exists. Sign it and rebuild this version.');
   if(!current.compact&&!safe.test(c.baseline))holds.push('First, missing or expired predecessor requires a documented baseline reference');
   break;
  }
  if(!p||identity(p)!==c.prior||!p.signoff||(!p.compact&&p.signoff.by===p.created_by)){holds.push('Prior close changed or expired. Rebuild from '+end);break}
  if(!current.compact)compare(p.close!.accounts,c,holds);
  carried.push(...p.close!.items);
  current=p;
 }
 return answer;
}
export function freezeClose(r:PackRecord,result:StatementPrepResult){
 if(!r.close)return;
 r.close={...r.close,verified:true,items:result.pack.exceptions.map((e,i)=>({
  origin:r.pack_id,id:e.transaction_id||r.pack_id+'-'+i,code:e.code,status:'OPEN' as const
 }))};
}

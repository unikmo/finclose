import {runtimeMode,runtimeReadiness} from './runtime-mode';
import {boundedJsonText,validateStatement} from './strict-statement';

const auth=['account/register','account/login','account/verify','account/verification','account/password-reset'];
const statement=['review-pack','review-packs'];
const fields='baseline_ref account_changes amendment_ref company_id company_name jurisdiction vat_registered period_start period_end date_order evidence_csv state tax_decision local_evidence csv_text opening_balance closing_balance'.split(' ');
const local='state locality source from to nexus taxability marketplace exemption remittance'.split(' ');
const clean=(v:unknown)=>typeof v==='string'&&v.length<=4096&&!/[\x00-\x1f\x7f]|%PDF-|data:.*;base64|^JVBERi0|^UEsDB/i.test(v);
export function validPayload(route:string,body:unknown){
 if(!body||typeof body!=='object'||Array.isArray(body))return false;
 const allowed=auth.includes(route)?['name','email','password','token','code']:statement.includes(route)?fields:
   route==='review-packs/[packId]'?['company_id','action','transaction_id','note','confirm_duplicate','revision','expected_revision','accept_open_items','pack_hash','archive_hash','category_code','vat_treatment','vat_rate','reason']:[];
 for(const [k,v] of Object.entries(body)){
  if(!allowed.includes(k))return false;
  if(k==='local_evidence'){
   if(v!==null&&(!v||typeof v!=='object'||Array.isArray(v)||!Object.entries(v).every(([a,b])=>local.includes(a)&&clean(b))))return false;
  }else if(k==='csv_text'||k==='evidence_csv'){
   if(k==='evidence_csv'&&v==='')continue;
   if(typeof v!=='string'||/^(?:JVBERi0|UEsDB|data:.*;base64)/i.test(v.trim()))return false;
   validateStatement(v);
  }else if(!clean(v)&&typeof v!=='boolean'&&!Number.isSafeInteger(v))return false;
 }
 return !statement.includes(route)||Object.prototype.hasOwnProperty.call(body,'csv_text');
}

// Use the resolved handler's static identity, never a user-supplied path.
export async function productionGuard(route:string,req?:Request){
 if(runtimeMode()!=='PRODUCTION'){
  if(process.env.FINBUKS_PRIVATE_ROOT==='/var/lib/finbuks'||process.env.FINBUKS_INTAKE==='CSV_ONLY')return new Response(null,{status:503});
  return;
 }
 const deny=(status:number)=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
 if(route==='account/logout'&&req?.method==='POST'&&!req.body)return;
 if(!req||!(auth.includes(route)||statement.includes(route)||route==='review-packs/[packId]'||route==='health'||route==='runtime'||route==='account/session'))return deny(403);
 if(!runtimeReadiness().real_data_allowed_by_config)return deny(503);
 if(req.method==='GET'&&!req.body&&['health','runtime','account/session','account/verify','review-packs','review-packs/[packId]'].includes(route))return;
 if(req.method!=='POST'||['health','runtime','account/session'].includes(route))return deny(403);
 try{
  const max=statement.includes(route)?4000000:16384;
  const size=req.headers.get('content-length');
  if(!size||!/^[1-9]\d*$/.test(size)||Number(size)>max||req.headers.has('transfer-encoding'))return deny(413);
  const raw=await boundedJsonText(req.clone(),max);
  if(Buffer.byteLength(raw)!==Number(size)||!validPayload(route,JSON.parse(raw)))return deny(400);
 }catch{return deny(400)}
}

import {prepareStatementReview} from '../lib/statement-prep.ts';
import {quarantine} from './rehearsal.mjs';
import {createServer} from 'node:http';

import {readFileSync} from 'node:fs';
import {parseBankStatementCsv} from '../lib/statement-intake.ts';
import {unreconciledIds} from '../lib/reconciliation.ts';
import {convert,rateIndex,liability,requireValue as check,drafts} from './review.mjs';

const html=readFileSync(new URL('./prepare.html',import.meta.url));
const client=readFileSync(new URL('./prepare.js',import.meta.url));
export const fixture=/^date,amount,currency,counterparty,description\n(?:\d{4}-\d\d-\d\d,-?\d{1,7}\.\d\d,[A-Z]{3},SYNTHETIC,(?:sale|refund|transfer|fee|payroll|remittance)\n){1,100}$/;
const quote=s=>'"'+String(s??'').replaceAll('"','""')+'"';
async function review(v,token,input,feed){
 const {csv,base,ledger,name,mime,rates=[]}=input;
 check(name==='synthetic.csv'&&mime==='text/csv'&&typeof csv==='string'&&Buffer.byteLength(csv)<16384&&fixture.test(csv),'synthetic CSV only');
 check(['USD','GEL','EUR','GBP'].includes(base)&&Array.isArray(ledger)&&ledger.length<=100,'scope');
 const parsed=parseBankStatementCsv(csv);
 check(!parsed.rejected.length&&parsed.transactions.length===csv.trim().split('\n').length-1,'invalid rows');
 const ids=new Set();
 for(const line of ledger){
  check(typeof line.ledger_id==='string'&&/^test-[0-9]+$/.test(line.ledger_id)&&!ids.has(line.ledger_id)&&Number.isSafeInteger(line.amount_cents)&&/^[A-Z]{3}$/.test(line.currency)&&/^\d{4}-\d{2}-\d{2}$/.test(line.date),'ledger');
  ids.add(line.ledger_id);
 }
 const missing=unreconciledIds(parsed.transactions,ledger);
 if(input.automatic===true){
  check(feed&&Array.isArray(rates)&&!rates.length,'automatic feed required');
  const seen=new Set();
  for(const t of parsed.transactions){
   const k=t.date+t.currency;
   if(t.currency===base||seen.has(k))continue;
   seen.add(k);
   check(seen.size<=10,'too many dates');
   try{rates.push(await feed.lookup(t.date,t.currency,base))}catch{/* convert marks missing quotes for review */}
  }
 }
 const observations=rateIndex(rates);
 const rows=parsed.transactions.map(t=>({...convert(t,base,observations),matched:!missing.includes(t.transaction_id)}));
 const result={base,rows,missing,review:rows.some(t=>!t.matched||t.issue||t.possible_duplicate_of)||!!parsed.warnings.length,warnings:parsed.warnings};
 const id=v.put(token,'pack',{...result,csv,ledger,rates});
 return {id,...result};
}
function exportCsv(pack){
 check(pack.rows.every(t=>t.converted!==null),'missing rate');
 const rows=pack.rows.map(t=>[t.date,t.description,t.amount_cents,t.currency,t.converted,t.base,t.observation?.rate||'1',t.observation?.source||'identity',t.observation?.reference||'',t.rounding||'',t.matched?'matched':'review',t.possible_duplicate_of?'duplicate review':'']);
 return ['date,kind,original_minor,currency,converted_minor,base,rate,source,reference,rounding,match,duplicate',...rows.map(row=>row.map(v=>quote(typeof v==='string'&&/^[\s=+@-]/.test(v)?"'"+v:v)).join(','))].join('\r\n');
}
export function pilot(v,origin,feed){

 return createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'");
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  const send=(code,data,type='application/json')=>{res.writeHead(code,{'Content-Type':type+'; charset=utf-8'});res.end(type==='application/json'?JSON.stringify(data):data)};
  try{
   check(req.headers.host===new URL(origin).host,'origin');
   const sid=(req.headers.cookie||'').match(/(?:^|; *)fb_pilot=([a-f0-9]{64})(?:;|$)/)?.[1]||'';
   if(req.method==='GET'&&req.url==='/api/account/session'){
    try{return send(200,{authenticated:true,user:v.identity(sid)})}catch{return send(200,{authenticated:false})}
   }
   const path=req.url.split('?')[0];
   if(req.method==='GET'&&req.headers['next-router-prefetch']){res.writeHead(204);return res.end()}
   if(req.method==='GET'&&['/icon.png','/brand/finbuks-icon-approved.png'].includes(path))
    return send(200,readFileSync((path==='/icon.png'?'app':'public')+path),'image/png');
   if(req.method==='GET'&&path==='/statement'){
    v.scope(sid);
    const page=readFileSync('.next/server/app/prepare.html','utf8');
    check(!/firebase|googleapis\.com/i.test(page),'external dependency');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'");
    return send(200,page,'text/html');
   }
   if(req.method==='GET'&&/^\/_next\/static\/[a-zA-Z0-9_./\[\]()-]+\.(js|css|woff2)$/.test(path)&&!path.includes('..')){
    const file=readFileSync('.next/'+path.slice(7));
    return send(200,file,path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'font/woff2');
   }
   if(req.method==='GET'&&req.url==='/prepare')return send(200,html,'text/html');
   if(req.method==='GET'&&req.url==='/prepare.js')return send(200,client,'text/javascript');
   check(req.method==='POST'&&req.headers.origin===origin&&req.headers['content-type']==='application/json','origin');
   const chunks=[];let size=0;
   for await(const b of req){size+=b.length;check(size<=60000,'size');chunks.push(b)}
   const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   const action=req.url.slice(1).replace(/^api\/account\/(login|register|logout)$/,'$1'),token=sid;
   const cookie=(s,n)=>res.setHeader('Set-Cookie','fb_pilot='+s+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+n+(origin.startsWith('https:')?'; Secure':''));
   if(['register','login'].includes(action)){
    const session=await v.auth(action,input.email,input.password,req.socket.remoteAddress);
    cookie(session,3600);return send(200,{ok:true,authenticated:true,user:v.identity(session)});
   }
   v.scope(token);
   if(action==='api/review-pack'){
    check(input.company_name==='SYNTHETIC'&&!input.company_id&&typeof input.csv_text==='string'&&input.csv_text.length<16384,'fixture');
    const csv=input.csv_text.trimEnd()+'\n';
    check(fixture.test(csv),'fixture');
    const candidates=v.list(token,'pack').map(id=>({id,pack:v.get(token,'pack',id)})).filter(x=>x.pack.csv===csv);
    const related=candidates.length===1?candidates[0]:undefined;
    const data=prepareStatementReview({company_name:'SYNTHETIC',csv_text:csv,period_start:input.period_start,
     period_end:input.period_end,date_order:input.date_order,jurisdiction:input.jurisdiction,vat_registered:input.vat_registered},Date.now(),{ledger_lines:related?.pack.ledger??[]});
    return send(200,{...data,archive_id:v.put(token,'statement',{csv,data,ledger_source:related?.id||null,actor:v.identity(token).user_id,created:Date.now()})});
   }
   if(action==='api/statement-history')return send(200,v.list(token,'statement'));
   if(action==='api/scan-fixture'){
    check(input.name==='synthetic.csv'&&input.mime==='text/csv'&&typeof input.csv==='string'&&fixture.test(input.csv),'fixture');
    const bytes=await quarantine(v,token,Buffer.from(input.csv));
    return send(200,{id:v.put(token,'scanned',{csv:bytes.toString()})});
   }
   if(action==='logout'){v.logout(token);cookie('',0);return send(200,{ok:true})}
   if(action==='list')return send(200,v.list(token,'pack'));
   if(action==='rates')return send(200,v.get(token,'pack',input.id).rates);
   if(action==='prepare')return send(200,await review(v,token,input,feed));
   if(action==='tax'||action==='draft'){
    const result=action==='tax'?liability(input):drafts(input.date,input.memo,input.lines);
    return send(200,{id:v.put(token,action,result),result});
   }
   if(action==='export'){
    const csv=exportCsv(v.get(token,'pack',input.id));
    res.setHeader('Content-Disposition','attachment; filename="synthetic-review.csv"');
    return send(200,csv,'text/csv');
   }
   // No general upload or migration endpoints. A real upload needs independently verified scanning.
   return send(404,{error:'Unavailable'});
  }catch{send(400,{error:'Check your session, evidence and synthetic inputs. Missing rates block export.'})}
 });
}

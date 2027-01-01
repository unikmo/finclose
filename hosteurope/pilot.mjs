import {createServer} from 'node:http';

import {readFileSync} from 'node:fs';
import {parseBankStatementCsv} from '../lib/statement-intake.ts';
import {unreconciledIds} from '../lib/reconciliation.ts';
import {convert,rateIndex,liability,requireValue as check,drafts} from './review.mjs';

const html=readFileSync(new URL('./prepare.html',import.meta.url));
const client=readFileSync(new URL('./prepare.js',import.meta.url));
const fixture=/^date,amount,currency,counterparty,description\n(?:\d{4}-\d\d-\d\d,-?\d{1,7}\.\d\d,[A-Z]{3},SYNTHETIC,(?:sale|refund|transfer|fee|payroll|remittance)\n){1,100}$/;
const quote=s=>'"'+String(s??'').replaceAll('"','""')+'"';
function review(v,token,input){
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
export function pilot(v,origin){

 return createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'");
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  const send=(code,data,type='application/json')=>{res.writeHead(code,{'Content-Type':type+'; charset=utf-8'});res.end(type==='application/json'?JSON.stringify(data):data)};
  try{
   check(req.headers.host===new URL(origin).host,'origin');
   if(req.method==='GET'&&req.url==='/prepare')return send(200,html,'text/html');
   if(req.method==='GET'&&req.url==='/prepare.js')return send(200,client,'text/javascript');
   check(req.method==='POST'&&req.headers.origin===origin&&req.headers['content-type']==='application/json','origin');
   const chunks=[];let size=0;
   for await(const b of req){size+=b.length;check(size<=60000,'size');chunks.push(b)}
   const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   const action=req.url.slice(1),token=(req.headers.cookie||'').match(/(?:^|; *)fb_pilot=([a-f0-9]{64})(?:;|$)/)?.[1]||'';
   const cookie=(s,n)=>res.setHeader('Set-Cookie','fb_pilot='+s+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+n+(origin.startsWith('https:')?'; Secure':''));
   if(['register','login'].includes(action)){
    const session=await v.auth(action,input.email,input.password,req.socket.remoteAddress);
    cookie(session,3600);return send(200,{ok:true});
   }
   v.scope(token);
   if(action==='logout'){v.logout(token);cookie('',0);return send(200,{ok:true})}
   if(action==='list')return send(200,v.list(token,'pack'));
   if(action==='rates')return send(200,v.get(token,'pack',input.id).rates);
   if(action==='prepare')return send(200,review(v,token,input));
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

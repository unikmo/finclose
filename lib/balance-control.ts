import {columnKind,type NormalisedBankTransaction} from './statement-intake';
import {states,stateNotes,taxSources,checked} from './state-references';
import {marketFor} from './eu-market-review';
import {validateStatement} from './strict-statement';

export const evidenceHeader='type,link,currency,minor,closing,count,reference,date,numerator,denominator';
const accounts:Record<string,string>={sale:'Revenue clearing',expense:'Operating expenses',fee:'Gateway fees',refund:'Sales returns',chargeback:'Disputes',transfer:'Transfer clearing',payroll:'Payroll payable',tax:'Tax payable',rounding:'Documented rounding'};
const num=(v:string)=>/^-?(0|[1-9]\d{0,14})$/.test(v)?BigInt(v):null;
const safe=(v:string)=>/^[A-Za-z0-9][A-Za-z0-9_.:/-]{1,125}$/.test(v);
export const scopedHeader=evidenceHeader+',account_id,statement_id';
const zeroUnits=new Set(['JPY','XAF']);
const units=(t:NormalisedBankTransaction)=>zeroUnits.has(t.currency)?t.amount_cents/100:t.amount_cents;
const id=(v:string)=>/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(v);
const keyOf=(currency:string,account='',statement='')=>account||statement?[currency,account,statement].join('/'):currency;

export function sourceShape(csv:string){
 const {rows,starts,delimiter}=validateStatement(csv);
 const columns=rows[0].map(cell=>columnKind(cell));
 const allowed=['account_id','statement_id','date','currency','amount','debit','credit','description','counterparty','reference','payee','payer'];
 const scoped=columns.includes('account_id');
 const single=columns.includes('amount');
 const valid=columns.every(k=>k&&allowed.includes(k))&&new Set(columns).size===columns.length&&
   columns.includes('date')&&columns.includes('currency')&&scoped===columns.includes('statement_id')&&
   (single?!columns.includes('debit')&&!columns.includes('credit'):columns.includes('debit')&&columns.includes('credit'));
 return {rows,starts,delimiter,columns,scoped,single,valid};
}
export function exactSource(csv:string,tx:NormalisedBankTransaction[]){
 const {rows,starts,delimiter,columns,scoped,single,valid}=sourceShape(csv);
 if(!valid||rows.length!==tx.length+1)return false;
 const byRow=new Map(tx.map(t=>[t.source_row,t]));
 return rows.slice(1).every((cells,i)=>{
   const t=byRow.get(starts[i+1]),get=(name:string)=>cells[columns.indexOf(name)]||'';
   if(!t||get('date')!==t.date||get('currency')!==t.currency)return false;
   if(scoped&&(!id(get('account_id'))||!id(get('statement_id'))||get('account_id')!==t.account_id||get('statement_id')!==t.statement_id))return false;
   const digits=zeroUnits.has(t.currency)?0:2;
   const parse=(s:string)=>{
    if(s.includes(',')&&delimiter===',')return null;
    const m=/^([+-]?)(\d{1,15})(?:[.,](\d{1,2}))?$/.exec(s);
    if(!m||(m[3]||'').length>digits)return null;
    return BigInt(m[1]+m[2]+(m[3]||'').padEnd(2,'0'));
   };
   if(single)return parse(get('amount'))===BigInt(t.amount_cents);
   const debit=parse(get('debit')||'0'),credit=parse(get('credit')||'0');
   return debit!==null&&credit!==null&&debit>=BigInt(0)&&credit>=BigInt(0)&&(!debit||!credit)&&credit-debit===BigInt(t.amount_cents);
 });
}
const currencyCodes=new Set('EUR USD GBP CHF GEL PLN DKK SEK CZK HUF RON NOK CAD AUD NZD SGD HKD ZAR TZS MUR XAF JPY'.split(' '));
const quote=(x:string)=>'"'+x.replace(/"/g,'""')+'"';
function convert(x:bigint,n:bigint,d:bigint){
 const a=x<BigInt(0)?-x:x;
 return (x<BigInt(0)?-BigInt(1):BigInt(1))*((a*n*BigInt(2)+d)/(d*BigInt(2)));
}
type Row={account:string;statement:string;type:string;link:string;currency:string;minor:bigint;closing:string;count:string;reference:string;date:string;numerator:string;denominator:string};
export function balanceReview(tx:NormalisedBankTransaction[],country:string,base:string,period:{start:string;end:string},
 evidence:unknown,state:unknown,rejected:number,taxDecision:unknown,local:unknown,source?:string,opening?:number|null,closing?:number|null){
 const holds=new Set<string>(),tax=new Set<string>(),lines:string[][]=[];
 const controls=new Map<string,Row>(),pieces=new Map<string,Row[]>(),fx=new Map<string,Row>();
 const transfers=new Map<string,{amount:bigint;bank:string}[]>(),seen=new Set<string>();
 let scoped=false;
 const controlRefs=new Set<string>(),statementIds=new Set<string>(),accountKeys=new Set<string>();
 const scope=country==='US'&&typeof state==='string'&&Object.hasOwn(states,state)?state:'';
 const profile=marketFor(country);
 const sources=scope?[states[scope].url]:profile?.sources||taxSources[country]||[];
 if(source!==undefined){
  try{
   scoped=sourceShape(source).scoped;
   if(!exactSource(source,tx))holds.add('Check columns, ISO dates, statement IDs, currency and decimal precision');
  }catch{holds.add('Invalid statement CSV')}
 }else if(!tx.length)holds.add('No statement source');
 if(rejected)holds.add('Rejected statement rows: '+rejected);
 if(!currencyCodes.has(base))holds.add('Unsupported base currency');
 if(typeof evidence!=='string'||!evidence.trim())holds.add('Statement and allocation evidence required');
 else {
  const {rows}=validateStatement(evidence);
  const header=rows.shift()!;
  const multi=header.length===12;
  if(header.some((name,i)=>name!==(multi?scopedHeader:evidenceHeader).split(',')[i])||(!multi&&header.length!==10))throw Object.assign(Error('Use the exact evidence CSV header'),{status:400});
  if(scoped!==multi)holds.add('Account format differs between evidence and statement');
  for(const [i,fields] of rows.entries()){
   const [type,link,currency,value,closing,count,reference,date,numerator,denominator,account='',statement='']=fields;
   const minor=num(value),scope=keyOf(currency,account,statement);
   if(multi&&type!=='fx'&&(!id(account)||!id(statement)))holds.add('Invalid account or statement ID');
   if(type==='fx'&&(account||statement))holds.add('FX must be currency-level');
   if(minor===null||!safe(reference)||!currencyCodes.has(currency)||fields.some(cell=>!/^[-A-Za-z0-9_.:/]*$/.test(cell))){
    holds.add('Invalid evidence line '+(i+2));continue;
   }
   const r={account,statement,type,link,currency,minor,closing,count,reference,date,numerator,denominator};
   if(type==='statement'){
    if(link||controls.has(scope)||controlRefs.has(reference)||(multi&&(statementIds.has(statement)||accountKeys.has(currency+"/"+account)))||num(closing)===null||!/^\d{1,6}$/.test(count)||date!==period.end||numerator||denominator)holds.add('Invalid or duplicate control '+currency);
    else {controls.set(scope,r);controlRefs.add(reference);statementIds.add(statement);accountKeys.add(currency+'/'+account)}
   }else if(type==='fx'){
    const k=currency+'/'+date;
    if(link!==base||minor!==BigInt(0)||closing||count||fx.has(k)||!/^\d{1,12}$/.test(numerator)||!/^\d{1,12}$/.test(denominator)||!BigInt(numerator)||!BigInt(denominator))holds.add('Invalid or duplicate FX '+k);
    else fx.set(k,r);
   }else{
    if(!Object.hasOwn(accounts,type)||!link||!minor||closing||count||numerator||denominator||seen.has(reference))holds.add('Invalid or repeated allocation '+(i+2));
    seen.add(reference);
    const group=pieces.get(link)||[];group.push(r);pieces.set(link,group);
   }
  }
 }
 const movements=new Map<string,{net:bigint;count:number}>(),totals=new Map<string,bigint>(),baseTotals=new Map<string,bigint>();
 const usedFx=new Set<string>(),usedLinks=new Set<string>();
 const refs=new Set<string>();
 const linkFor=(t:NormalisedBankTransaction)=>t.transaction_id;
 for(const t of tx){
  const link=linkFor(t),ccy=t.currency;
  if(!currencyCodes.has(ccy)||!Number.isSafeInteger(t.amount_cents)||t.date<period.start||t.date>period.end||!t.amount_cents){holds.add('Invalid statement row '+link);continue}
  const scope=keyOf(ccy,t.account_id,t.statement_id);
  if(!Number.isSafeInteger(units(t))){holds.add("Unsupported precision "+link);continue}
  const amount=BigInt(units(t)),m=movements.get(scope)||{net:BigInt(0),count:0};
  m.net+=amount;m.count++;movements.set(scope,m);
  if(refs.has(link)||t.possible_duplicate_of)holds.add('Duplicate requires resolution '+link);
  refs.add(link);
  const rateKey=ccy+'/'+t.date,rate=fx.get(rateKey);
  if(ccy!==base&&!rate){holds.add('Missing dated FX '+rateKey);continue}
  if(ccy!==base)usedFx.add(rateKey);
  const n=ccy===base?BigInt(1):BigInt(rate!.numerator),d=ccy===base?BigInt(1):BigInt(rate!.denominator);
  const group=pieces.get(link)||[];usedLinks.add(link);
  if(!group.length){holds.add('Missing receipt, payout or payroll evidence '+link);continue}
  if(group.some(r=>keyOf(r.currency,r.account,r.statement)!==scope||r.date!==t.date)||group.reduce((s,r)=>s+r.minor,BigInt(0))!==amount)holds.add('Unmatched allocation '+link);
  if(group.reduce((s,r)=>s+convert(r.minor,n,d),BigInt(0))!==convert(amount,n,d))holds.add('FX rounding or payout difference '+link);
  for(const r of group){
   if(!Object.hasOwn(accounts,r.type))continue;
   const translated=convert(r.minor,n,d),positive=r.minor>BigInt(0);
   if((['expense','fee','payroll','refund','chargeback','tax'].includes(r.type)&&positive)||(r.type==='sale'&&!positive))holds.add('Direction mismatch '+link);
   if(!translated)holds.add('Below base precision '+link);
   if(r.type==='rounding'&&(r.minor>BigInt(1)||r.minor< -BigInt(1)))holds.add('Rounding exceeds one minor unit '+link);
   if(r.type==='transfer'){
    const pair=r.reference.split(':')[0],legs=transfers.get(pair)||[];
    if(!r.reference.includes(':')||!pair)holds.add('Missing transfer pair reference');
    legs.push({amount:translated,bank:t.account_id||ccy});transfers.set(pair,legs);
   }
   const account=accounts[r.type],key=ccy+'/'+account;
   totals.set(key,(totals.get(key)||BigInt(0))+r.minor);
   baseTotals.set(account,(baseTotals.get(account)||BigInt(0))+translated);
   for(const [label,signed,converted] of [['Bank',r.minor,translated],[account,-r.minor,-translated]] as const){
    lines.push([link,t.date,ccy,label,signed>BigInt(0)?String(signed):'0',signed<BigInt(0)?String(-signed):'0',base,converted>BigInt(0)?String(converted):'0',converted<BigInt(0)?String(-converted):'0',r.reference,ccy===base?'identity':rate!.reference,String(n),String(d),t.account_id||"",t.statement_id||""]);
   }
  }
 }
 for(const [k,legs] of transfers)if(legs.length!==2||legs[0].amount+legs[1].amount!==BigInt(0)||(scoped&&legs[0].bank===legs[1].bank))holds.add('Unpaired transfer '+k);
 for(const k of pieces.keys())if(!usedLinks.has(k))holds.add('Extra allocation '+k);
 for(const k of fx.keys())if(!usedFx.has(k))holds.add('Unused rate '+k);
 for(const ccy of new Set([...controls.keys(),...movements.keys()])){
   const m=movements.get(ccy),r=controls.get(ccy);
   if(!r||(m?.count||0)!==Number(r.count)||r.minor+(m?.net||BigInt(0))!==num(r.closing))holds.add('Check opening, closing and count '+ccy);
 }
 if(opening!=null&&closing!=null){
  const supplied=controls.get(base);
  if(zeroUnits.has(base)){opening/=100;closing/=100}
  if(!Number.isInteger(opening)||!Number.isInteger(closing))holds.add('Invalid balance precision');
  else
  if(!supplied||supplied.minor!==BigInt(opening)||num(supplied.closing)!==BigInt(closing))holds.add('Conflicting statement balances');
 }
 if(!controls.size)holds.add('No statement control');
 if(tx.length&&!lines.length)holds.add('No matched journal');
 if(!sources.length)tax.add('Missing jurisdiction source');
 if(country==='US'){
  if(!scope)tax.add('Select a state or DC');
  else tax.add(states[scope].name+' · '+(stateNotes[scope]||'Review destination and local rates'));
  tax.add('Confirm nexus, product taxability, marketplace responsibility, exemptions, location, rate dates and remittance');
 }else{
  tax.add('Check registration, taxable supplies, exemptions, rate dates and reverse charge');
  if(country==='GB')tax.add('UK £90,000 threshold from April 2024: review rolling 12 months and next 30 days, NI goods, services, zero and reduced rates');
  if(country==='CH')tax.add('Swiss liability and worldwide turnover; distinguish 8.1%, 2.6% and 3.8% accommodation from 2024');
  if(country==='GE')tax.add('Review GEL 100,000 rolling 12 months, small business status, imported services and NBG quote units');
 }
 if(period.end>checked)tax.add('Refresh dated tax evidence');
 let localReady=true;
 if(country==='US'){
  const e=typeof local==='object'&&local?local as Record<string,unknown>:{};
  localReady=!!scope && e.state===scope && ['locality','source','nexus','taxability','marketplace','exemption','remittance'].every(k=>typeof e[k]==='string'&&safe(String(e[k]))) &&
    typeof e.source==='string'&&/^https:\/\//.test(e.source)&&
    [e.from,e.to].every(v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v)&&
    String(e.from)<=period.start&&String(e.to)>=period.end;
  if(!localReady) tax.add('Hold for dated local evidence and reviewer decision references');
 }
 const header='transaction,date,currency,account,debit_minor,credit_minor,base,base_debit_minor,base_credit_minor,evidence,fx_source,numerator,denominator,account_id,statement_id';
 const serial=(map:Map<string,bigint>)=>Object.fromEntries([...map].map(([k,v])=>[k,String(v)]));
 return {empty:!tx.length,controls:[...controls.values()].map(r=>({...r,minor:String(r.minor)})),balanced:holds.size===0,holds:[...holds],tax_review:[...tax],sources,state:scope,
  review_reference:typeof taxDecision==='string'?taxDecision.slice(0,126):'',
  local_references:scope&&localReady?Object.fromEntries(Object.entries(local as Record<string,unknown>).filter(([k])=>['locality','source','from','to','nexus','taxability','marketplace','exemption','remittance'].includes(k)).map(([k,v])=>[k,String(v)])):{},
  taxReviewed:localReady&&sources.length>0&&typeof taxDecision==='string'&&safe(taxDecision),
  category_minor:serial(totals),translated_minor:serial(baseTotals),
  links:tx.map(t=>({id:t.transaction_id,row:t.source_row,date:t.date,currency:t.currency,minor:units(t),account:t.account_id||'',statement:t.statement_id||''})),
  proposed_csv:holds.size?'':[header,...lines.map(row=>row.map(quote).join(','))].join('\r\n')};
}

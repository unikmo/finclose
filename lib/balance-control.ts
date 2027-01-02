import type {NormalisedBankTransaction} from './statement-intake';
import {states,stateNotes,taxSources,checked} from './state-references';
import {marketFor} from './eu-market-review';
import {validateStatement} from './strict-statement';

export const evidenceHeader='type,link,currency,minor,closing,count,reference,date,numerator,denominator';
const accounts:Record<string,string>={sale:'Revenue clearing',expense:'Operating expenses',fee:'Gateway fees',refund:'Sales returns',chargeback:'Disputes',transfer:'Transfer clearing',payroll:'Payroll payable',tax:'Tax payable',rounding:'Documented rounding'};
const num=(v:string)=>/^-?(0|[1-9]\d{0,14})$/.test(v)?BigInt(v):null;
const safe=(v:string)=>/^[A-Za-z0-9][A-Za-z0-9_.:/-]{1,125}$/.test(v);
// Final verification accepts a narrow decimal dialect. Other bank formats stay draft-only.
export function exactSource(csv:string,tx:NormalisedBankTransaction[]){
 const rows=csv.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/\n$/,'').split('\n');
 const header=rows.shift()!.toLowerCase().split(',');
 const amount=header.indexOf('amount'),currency=header.indexOf('currency'),date=header.indexOf('date');
 if(amount<0||currency<0||date<0||new Set(header).size!==header.length||rows.length!==tx.length||
   header.some(h=>!['date','amount','currency','description','reference','counterparty'].includes(h)))return false;
 const byRow=new Map(tx.map(t=>[t.source_row,t]));
 return rows.every((row,i)=>{
   const cells=row.split(','),t=byRow.get(i+2);
   if(!t||row.includes('"')||cells.length!==header.length||cells[date]!==t.date||cells[currency]!==t.currency)return false;
   const m=/^(-?)([0-9]+)(?:\.(\d{1,2}))?$/.exec(cells[amount]);
   return !!m&&BigInt(m[1]+m[2]+(m[3]||'').padEnd(2,'0'))===BigInt(t.amount_cents);
 });
}
const currencyCodes=new Set('EUR USD GBP CHF GEL PLN DKK SEK CZK HUF RON NOK CAD AUD NZD SGD HKD ZAR TZS MUR XAF'.split(' '));
const quote=(x:string)=>'"'+x.replace(/"/g,'""')+'"';
function convert(x:bigint,n:bigint,d:bigint){
 const a=x<BigInt(0)?-x:x;
 return (x<BigInt(0)?-BigInt(1):BigInt(1))*((a*n*BigInt(2)+d)/(d*BigInt(2)));
}
type Row={type:string;link:string;currency:string;minor:bigint;closing:string;count:string;reference:string;date:string;numerator:string;denominator:string};
export function balanceReview(tx:NormalisedBankTransaction[],country:string,base:string,period:{start:string;end:string},
 evidence:unknown,state:unknown,rejected:number,taxDecision:unknown,local:unknown,source?:string,opening?:number|null,closing?:number|null){
 const holds=new Set<string>(),tax=new Set<string>(),lines:string[][]=[];
 const controls=new Map<string,Row>(),pieces=new Map<string,Row[]>(),fx=new Map<string,Row>();
 const transfers=new Map<string,bigint[]>(),seen=new Set<string>();
 if(!tx.length)holds.add('No statement transactions');
 const scope=country==='US'&&typeof state==='string'&&Object.hasOwn(states,state)?state:'';
 const profile=marketFor(country);
 const sources=scope?[states[scope].url]:profile?.sources||taxSources[country]||[];
 if(source!==undefined&&!exactSource(source,tx))holds.add('Verified statements need ISO dates, explicit currency and exact decimal amounts without inline fees or extra columns');
 if(rejected)holds.add('Rejected statement rows: '+rejected);
 if(!currencyCodes.has(base))holds.add('Unsupported base currency');
 if(typeof evidence!=='string'||!evidence.trim())holds.add('Statement and allocation evidence required');
 else {
  validateStatement(evidence);
  const rows=evidence.replace(/\r/g,'').trimEnd().split('\n');
  if(rows.shift()!==evidenceHeader)throw Object.assign(Error('Use the exact evidence CSV header'),{status:400});
  for(const [i,line] of rows.entries()){
   const [type,link,currency,value,closing,count,reference,date,numerator,denominator]=line.split(',');
   const minor=num(value);
   if(line.includes('"')||line.split(',').length!==10||minor===null||!safe(reference)||!currencyCodes.has(currency)||!/^[-A-Za-z0-9_.:/,]*$/.test(line)){
    holds.add('Invalid evidence line '+(i+2));continue;
   }
   const r={type,link,currency,minor,closing,count,reference,date,numerator,denominator};
   if(type==='statement'){
    if(link||controls.has(currency)||num(closing)===null||!/^\d{1,6}$/.test(count)||date!==period.end||numerator||denominator)holds.add('Invalid or duplicate control '+currency);
    else controls.set(currency,r);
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
  const amount=BigInt(t.amount_cents),m=movements.get(ccy)||{net:BigInt(0),count:0};
  m.net+=amount;m.count++;movements.set(ccy,m);
  if(refs.has(link)||t.possible_duplicate_of)holds.add('Duplicate requires resolution '+link);
  refs.add(link);
  const rateKey=ccy+'/'+t.date,rate=fx.get(rateKey);
  if(ccy!==base&&!rate){holds.add('Missing dated FX '+rateKey);continue}
  if(ccy!==base)usedFx.add(rateKey);
  const n=ccy===base?BigInt(1):BigInt(rate!.numerator),d=ccy===base?BigInt(1):BigInt(rate!.denominator);
  const group=pieces.get(link)||[];usedLinks.add(link);
  if(!group.length){holds.add('Missing receipt, payout or payroll evidence '+link);continue}
  if(group.some(r=>r.currency!==ccy||r.date!==t.date)||group.reduce((s,r)=>s+r.minor,BigInt(0))!==amount)holds.add('Unmatched allocation '+link);
  if(group.reduce((s,r)=>s+convert(r.minor,n,d),BigInt(0))!==convert(amount,n,d))holds.add('FX rounding or payout difference '+link);
  for(const r of group){
   if(!Object.hasOwn(accounts,r.type))continue;
   const translated=convert(r.minor,n,d),positive=r.minor>BigInt(0);
   if((['expense','fee','payroll','refund','chargeback','tax'].includes(r.type)&&positive)||(r.type==='sale'&&!positive))holds.add('Direction mismatch '+link);
   if(!translated)holds.add('Below base precision '+link);
   if(r.type==='rounding'&&(r.minor>BigInt(1)||r.minor< -BigInt(1)))holds.add('Rounding exceeds one minor unit '+link);
   if(r.type==='transfer'){
    const pair=r.reference.split(':')[0],legs=transfers.get(pair)||[];
    legs.push(translated);transfers.set(pair,legs);
   }
   if(ccy==='XAF' && r.minor%BigInt(100)!==BigInt(0))holds.add('Fractional XAF '+link);
   const account=accounts[r.type],key=ccy+'/'+account;
   totals.set(key,(totals.get(key)||BigInt(0))+r.minor);
   baseTotals.set(account,(baseTotals.get(account)||BigInt(0))+translated);
   for(const [label,signed,converted] of [['Bank',r.minor,translated],[account,-r.minor,-translated]] as const){
    lines.push([link,t.date,ccy,label,signed>BigInt(0)?String(signed):'0',signed<BigInt(0)?String(-signed):'0',base,converted>BigInt(0)?String(converted):'0',converted<BigInt(0)?String(-converted):'0',r.reference,ccy===base?'identity':rate!.reference,String(n),String(d)]);
   }
  }
 }
 for(const [k,legs] of transfers)if(legs.length!==2||legs[0]+legs[1]!==BigInt(0))holds.add('Unpaired transfer '+k);
 for(const k of pieces.keys())if(!usedLinks.has(k))holds.add('Extra allocation '+k);
 for(const k of fx.keys())if(!usedFx.has(k))holds.add('Unused rate '+k);
 for(const ccy of new Set([...controls.keys(),...movements.keys()])){
   const m=movements.get(ccy),r=controls.get(ccy);
   if(!m||!r||m.count!==Number(r.count)||r.minor+m.net!==num(r.closing))holds.add('Check opening, closing and count '+ccy);
 }
 if(opening!=null&&closing!=null){
  const supplied=controls.get(base);
  if(!supplied||supplied.minor!==BigInt(opening)||num(supplied.closing)!==BigInt(closing))holds.add('Conflicting statement balances');
 }
 if(!lines.length)holds.add('No matched journal');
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
 const header='transaction,date,currency,account,debit_minor,credit_minor,base,base_debit_minor,base_credit_minor,evidence,fx_source,numerator,denominator';
 const serial=(map:Map<string,bigint>)=>Object.fromEntries([...map].map(([k,v])=>[k,String(v)]));
 return {balanced:holds.size===0,holds:[...holds],tax_review:[...tax],sources,state:scope,
  review_reference:typeof taxDecision==='string'?taxDecision.slice(0,126):'',
  local_references:scope&&localReady?Object.fromEntries(Object.entries(local as Record<string,unknown>).filter(([k])=>['locality','source','from','to','nexus','taxability','marketplace','exemption','remittance'].includes(k)).map(([k,v])=>[k,String(v)])):{},
  taxReviewed:localReady&&sources.length>0&&typeof taxDecision==='string'&&safe(taxDecision),
  category_minor:serial(totals),translated_minor:serial(baseTotals),
  links:tx.map(t=>({id:t.transaction_id,row:t.source_row,date:t.date,currency:t.currency,minor:t.amount_cents})),
  proposed_csv:holds.size?'':[header,...lines.map(row=>row.map(quote).join(','))].join('\r\n')};
}

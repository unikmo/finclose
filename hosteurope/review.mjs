import {markets,rateEvidence,referenceSource} from '../lib/eu-market-review.ts';
// Review-only calculations. All inputs are tax-exclusive integer minor units.
// Category, location, registration and nexus decisions must come from a reviewer.
export const euSnapshot=Object.fromEntries(Object.entries(markets).filter(([c])=>!['CM','TZ','ZA','MU'].includes(c)).map(([code,p])=>[code,p.rate*100]));
export const rules={
 ...Object.fromEntries(Object.entries(markets).map(([code,p])=>[code,{
  currency:p.currency,bps:p.rate*100,from:p.from,profile:true,verifiedOn:p.verifiedOn,historicalThrough:p.historicalThrough,source:p.sources[0],sources:p.sources,note:p.note
 }])),
 MA:{currency:'USD',from:'2009-08-01',bps:625,source:'https://www.mass.gov/technical-information-release/tir-09-11-change-in-rate-scope-and-computation-of-salesuse-taxes'},
 MI:{currency:'USD',from:'1994-05-01',bps:600,source:'https://www.michigan.gov/treasury/reference/rab/content/1994/revenue-administrative-bulletin-1994-3',agency:'https://www.michigan.gov/taxes/business-taxes/sales-use-tax'},
 TX:{currency:'USD',from:'1990-07-01',bps:625,source:'https://comptroller.texas.gov/transparency/local/quarterly-report/hist.php',local:'https://comptroller.texas.gov/taxes/sales/faq/local.php',rounding:'https://comptroller.texas.gov/taxes/sales/faq/collection.php'},
 GE:{currency:'GEL',from:'2021-01-01',bps:1800,source:'https://www.matsne.gov.ge/en/document/view/1043717',article:'166–167',agency:'https://rs.ge/LegalEntityTaxes?cat=3&tab=1'},
 EE:{currency:'EUR',from:'2025-07-01',bps:2400,source:'https://www.emta.ee/en/admin/content/handbook_article/39'},
 DE:{currency:'EUR',from:'2021-01-01',bps:1900,source:'https://www.gesetze-im-internet.de/ustg_1980/__12.html'},
 GB:{currency:'GBP',from:'2011-01-04',bps:2000,source:'https://www.gov.uk/guidance/vat-guide-notice-700'}
};
export function requireValue(ok,reason){if(!ok)throw Error(reason)}
const check=requireValue;
export const iso=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const evidence=x=>typeof x==='string'&&x.trim().length>=3&&x.length<200;
const money=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e11;
function round(n,d){
 const out=Number(((n<0n?-n:n)*2n+d)/(2n*d));
 check(Number.isSafeInteger(out),'overflow');
 return n<0n?-out:out;
}
export function liability({market,period,sales,remittances}){
 check(Object.hasOwn(rules,market)&&iso(period+'-01'),'unsupported scope');
 const rule=rules[market],us=rule.currency==='USD',tx=market==='TX',ids=new Set();
 check(Array.isArray(sales)&&sales.length>0&&Array.isArray(remittances)&&sales.length+remittances.length<=1000,'size');
 function unique(row){check(evidence(row.id)&&!ids.has(row.id),'duplicate or missing evidence ID');ids.add(row.id)}
 const rows=sales.map(x=>{
  unique(x);
  check(iso(x.date)&&x.date.slice(0,7)===period&&money(x.net)&&money(x.collected)&&x.currency===rule.currency,'sale outside period or invalid');
  const issues=[];
  const evidenceState=rule.profile?rateEvidence(market,x.date):null;
  if(rule.profile){
   if(market==='TZ' && (x.mainland!==true||x.withholdingAgent!==false||x.buyerRegistered!==true||!evidence(x.paymentEvidence))) issues.push('confirm mainland registered buyer, payment and withholding');
   if(market==='CM' && (x.withholdingAgent!==false||!evidence(x.surchargeEvidence))) issues.push('confirm surcharge and withholding');
   if(!['HISTORICAL','CHECKED'].includes(evidenceState))issues.push(evidenceState);
   if(!evidence(x.territoryEvidence)||!evidence(x.taxPointEvidence))issues.push('confirm territory and tax point');
   if(x.reverseCharge!==false)issues.push('verify reverse charge and VAT IDs');
   if(x.specialScheme!==false)issues.push('verify reduced rates, exemptions and special schemes');
  }
  if(x.date<rule.from)issues.push('date outside rule window');
  if(!evidence(x.invoice))issues.push('invoice required');
  if(x.net<0||x.collected<0)issues.push('link refund to original sale');
  if(x.domestic!==true)issues.push('check place of supply');
  if(!evidence(x.decision)||x.registered!==true)issues.push('registration evidence');
  if(us&&x.nexus!=='confirmed')issues.push('nexus determination');
  if(x.marketplace!==false)issues.push('marketplace responsibility');
  if(x.category==='exempt'){
   if(!evidence(x.certificate))issues.push('exemption evidence');
  }else if(x.category!==(us?'standard-retail-goods':'standard-domestic'))issues.push('category review');
  if(tx&&(!evidence(x.locality)||!evidence(x.localSource)||!Number.isInteger(x.localBps)||x.localBps<0||x.localBps>200||
    !iso(x.localFrom)||!iso(x.localThrough)||x.date<x.localFrom||x.date>x.localThrough))issues.push('dated local rate and sourcing required');
  if(us&&!tx&&(x.localBps!==0||!evidence(x.localSource)||x.net*rule.bps%10000!==0))issues.push('verify local treatment and fractional cents');
  const rateBps=issues.length?null:x.category==='exempt'?0:rule.bps+(tx?x.localBps:0);
  const expected=rateBps===null?null:round(BigInt(x.net)*BigInt(rateBps),10000n);
  if(expected!==null&&expected!==x.collected)issues.push('tax collected differs');
  const referenceOnly=market!=='TZ'&&['HISTORICAL','CHECKED','CONFIRM_CURRENT_LAW'].includes(evidenceState)&&x.category==='standard-domestic'&&x.domestic===true&&x.net>=0
   ?round(BigInt(x.net)*BigInt(rule.bps),10000n):null;
  return {input:x,rateBps,expected,issues,...(rule.profile?{referenceOnly,evidenceState,source:referenceSource(market,x.date)}:{})};
 });
 let paid=0;
 for(const p of remittances){
  unique(p);
  check(p.period===period&&p.market===market&&p.currency===rule.currency&&iso(p.date)&&money(p.amount)&&p.amount>0&&evidence(p.receipt),'remittance scope or proof');
  paid+=p.amount;
 }
 const collected=sales.reduce((n,x)=>n+x.collected,0);
 const expected=rows.some(x=>x.expected===null)?null:rows.reduce((n,x)=>n+x.expected,0);
 return {market,period,rule,rows,remittances,expected,collected,paid,collectedLessPaid:collected-paid,
  review:!!rule.profile||rows.some(x=>x.issues.length)||collected!==paid,scope:'Monthly evidence comparison only. No return, input credit, filing or payment.'};
}
export function rateIndex(observations){
 check(Array.isArray(observations)&&observations.length<=400,'rate count');
 const map=new Map();
 for(const r of observations){
  check(iso(r.date)&&/^[A-Z]{3}$/.test(r.from)&&/^[A-Z]{3}$/.test(r.to)&&r.from!==r.to&&
    typeof r.rate==='string'&&/^\d{1,8}(\.\d{1,12})?$/.test(r.rate)&&Number(r.rate)>0&&evidence(r.source)&&evidence(r.reference),'invalid FX evidence');
  const key=[r.date,r.from,r.to].join('/');
  check(!map.has(key),'duplicate rate');
  map.set(key,Object.freeze({...r}));
 }
 return map;
}
export function convert(row,base,rates){
 const {date,currency,amount_cents}=row;
 check(iso(date)&&money(amount_cents)&&/^[A-Z]{3}$/.test(base)&&/^[A-Z]{3}$/.test(currency),'invalid amount or currency');
 const supported=['USD','GEL','EUR','GBP','CHF','CAD','PLN','DKK','SEK'];
 if(!supported.includes(base)||!supported.includes(currency))return {...row,base,converted:null,issue:'currency precision review'};
 if(currency===base)return {...row,base,converted:amount_cents};
 const observation=rates.get([date,currency,base].join('/'));
 if(!observation)return {...row,base,converted:null,issue:'missing dated rate'};
 const [whole,frac='']=observation.rate.split('.');
 const converted=round(BigInt(amount_cents)*BigInt(whole+frac),10n**BigInt(frac.length));
 return {...row,base,converted,observation,rounding:'nearest minor unit, ties away from zero'};
}
export function settlement(lines,bank){
 check(lines.length&&money(bank)&&lines.every(l=>l.base===lines[0].base&&money(l.converted)),'FX review required');
 const difference=bank-lines.reduce((sum,l)=>sum+l.converted,0);
 return {difference,review:difference!==0};
}
// Drafts only, no transport or credential access. Review account mappings separately.
export function drafts(date,memo,lines){
 check(iso(date)&&evidence(memo)&&Array.isArray(lines)&&lines.length>=2&&lines.length<=100,'journal');
 let sum=0;
 for(const l of lines){
  check(money(l.signed)&&l.signed!==0&&typeof l.qbo==='string'&&/^\d+$/.test(l.qbo)&&evidence(l.xero)&&l.approved===true,'mapped accounts required');
  sum+=l.signed;
 }
 check(sum===0,'unbalanced');
 return {
  quickbooks:{TxnDate:date,Line:lines.map(l=>({DetailType:'JournalEntryLineDetail',Description:memo,Amount:Math.abs(l.signed)/100,JournalEntryLineDetail:{PostingType:l.signed>0?'Debit':'Credit',AccountRef:{value:l.qbo}}}))},
  xero:{ManualJournals:[{Date:date,Narration:memo,Status:'DRAFT',LineAmountTypes:'NoTax',JournalLines:lines.map(l=>({AccountCode:l.xero,LineAmount:l.signed/100,Description:memo}))}]}
 };
}

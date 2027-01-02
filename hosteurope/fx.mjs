import {DatabaseSync} from 'node:sqlite';
import {iso,rateIndex,requireValue as check} from './review.mjs';
export function feed(file,request=fetch){
 const db=new DatabaseSync(file);
 db.exec('CREATE TABLE IF NOT EXISTS observations(k TEXT PRIMARY KEY, body TEXT NOT NULL)');
 async function lookup(date,from,to){
  const gel=[from,to].includes('GEL'),anchor=gel?'GEL':'EUR',code=from===anchor?to:from;
  check(iso(date)&&date<=new Date().toISOString().slice(0,10)&&[from,to].includes(anchor)&&
    ['USD','EUR','CHF','GBP','CAD','PLN','DKK','SEK'].includes(code)&&code!==anchor,'unsupported pair/date');
  const key=[date,from,to].join('/');
  const reference=gel?'https://nbg.gov.ge/gw/api/ct/monetarypolicy/currencies/en/json/?currencies='+code+'&date='+date:
   'https://data-api.ecb.europa.eu/service/data/EXR/D.'+code+'.EUR.SP00.A?startPeriod='+date+'&endPeriod='+date+'&format=csvdata';
  const cached=db.prepare('SELECT body FROM observations WHERE k=?').get(key);
  if(cached){
   const obs=JSON.parse(cached.body);
   check(rateIndex([obs]).get(key)?.reference===reference,'invalid cache');
   return obs;
  }
  const response=await request(reference,{redirect:'error',signal:AbortSignal.timeout(8000)});
  check(response.ok,'feed offline');
  const body=await response.text();
  check(body.length<65536,'unexpected feed');
  let raw,quantity=1;
  if(gel){
   const data=JSON.parse(body);
   check(data.length===1&&data[0].date.slice(0,10)===date&&data[0].currencies.length===1,'missing date');
   const c=data[0].currencies[0];
   check(c.code===code&&c.validFromDate.slice(0,10)===date,'missing currency');
   quantity=c.quantity;raw=String(c.rate);
  }else{
   const lines=body.trim().split(/\r?\n/);
   check(lines.length===2&&lines[0].startsWith('KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE,OBS_STATUS,'),'missing quote');
   const cols=lines[1].split(',');
   check(cols.slice(0,7).join(',')==='EXR.D.'+code+'.EUR.SP00.A,D,'+code+',EUR,SP00,A,'+date&&cols[8]==='A','unconfirmed quote');
   raw=cols[7];
  }
  check(/^\d{1,8}(\.\d{1,10})?$/.test(raw)&&Number(raw)>0&&Number.isSafeInteger(quantity)&&quantity>0,'invalid rate');
  let n=BigInt(raw.replace('.','')),d=BigInt(quantity)*10n**BigInt(raw.split('.')[1]?.length||0);
  if(gel?from===anchor:to===anchor)[n,d]=[d,n];
  const scaled=((2n*n*10n**12n+d)/(2n*d)).toString().padStart(13,'0');
  const obs={date,from,to,reference,source:gel?'NBG Georgia':'ECB',raw,quantity,fetchedAt:new Date().toISOString(),
   rate:scaled.slice(0,-12)+'.'+scaled.slice(-12),rateRounding:'half up, 12 decimal places'};
  rateIndex([obs]);
  db.prepare('INSERT OR IGNORE INTO observations VALUES(?,?)').run(key,JSON.stringify(obs));
  return JSON.parse(db.prepare('SELECT body FROM observations WHERE k=?').get(key).body);
 }
 return {lookup,close:()=>db.close()};
}

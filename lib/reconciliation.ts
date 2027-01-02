import type { NormalisedBankTransaction } from './statement-intake';

// Matches bank-statement rows against movements already posted in the ledger for
// the same bank account. A bank row is "unreconciled" when no ledger line has the
// same amount within a few days. One ledger line can clear only one bank row.

export type LedgerLine = { ledger_id: string; date: string; amount_cents: number; currency: string };

const MAX_DAYS_APART = 3;

function dayNumber(iso: string): number {
  return Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
}

// Match only mutually unique candidates. Neither file ordering nor duplicate IDs break ties.
function allocation(bank:NormalisedBankTransaction[], ledger:LedgerLine[]){
 const index=new Map<string,number[]>(), ids=new Set<string>(),duplicate=new Set<string>();
 const key=(currency:string,amount:number,day:number)=>[currency,amount,day].join('/');
 ledger.forEach((l,i)=>{
   if(ids.has(l.ledger_id))duplicate.add(l.ledger_id);
   ids.add(l.ledger_id);
   const k=key(l.currency,l.amount_cents,dayNumber(l.date));
   const candidates=index.get(k)||[];
   if(candidates.length<2)candidates.push(i);
   index.set(k,candidates);
 });
 const claims=new Map<number,number>(), used=new Set<number>();
 const candidates=bank.map(t=>{
   const rows:number[]=[];
   for(let offset=-MAX_DAYS_APART;offset<=MAX_DAYS_APART;offset++){
     for(const i of index.get(key(t.currency,t.amount_cents,dayNumber(t.date)+offset))||[]){
       claims.set(i,(claims.get(i)||0)+1); rows.push(i);
     }
   }
   return rows;
 });
 const missing=bank.filter((_,i)=>{
   const [j]=candidates[i];
   if(candidates[i].length!==1||claims.get(j)!==1||!ledger[j].ledger_id||duplicate.has(ledger[j].ledger_id))return true;
   used.add(j);return false;
 }).map(t=>t.transaction_id);
 return {missing,extra:ledger.filter((_,i)=>!used.has(i))};
}
export function unreconciledIds(bank:NormalisedBankTransaction[],ledger:LedgerLine[]){return allocation(bank,ledger).missing}
export function ledgerOnlyLines(bank:NormalisedBankTransaction[],ledger:LedgerLine[]){return allocation(bank,ledger).extra}

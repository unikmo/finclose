import {identity} from './month-continuity';
import type { DocumentStore as LocalStore } from './host-store';
import type { LearnedRule } from './categorisation-engine';
import type { AccountOverrides } from './account-map-custom';
import type { PackRecord, PackStore } from './pack-store';

// LocalStore implementation of PackStore (PILOT/PRODUCTION). Kept apart from
// pack-store.ts so the interface and in-memory store load without a live store.
// Queries need a composite index: finclose_prod_review_packs (company_id ASC, created_at DESC).

function conflict() {
  const error = new Error('this pack was changed by someone else; reload and try again');
  (error as Error & { status?: number }).status = 409;
  return error;
}

const PACKS = 'finclose_prod_review_packs';
const INPUTS = 'finclose_prod_review_pack_inputs';
const CHECKPOINTS='finclose_prod_close_points';
const RULES = 'finclose_prod_learned_rules';
const ACCOUNTS = 'finclose_prod_account_maps';

function safeId(value: string) { return value.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120); }

// TTL policies need a timestamp field; expires_at stays a plain number for the app's own checks.
const withTtl = <T extends { expires_at: number }>(doc: T) => ({ ...doc, ttl_at: new Date(doc.expires_at) });
function strip<T>(data: Record<string,any>): T {
  const { ttl_at: _ttl, ...rest } = data;
  return rest as T;
}

// Compact facts only; no notes, documents, raw rows, statement names or client names.
export function checkpoint(record:PackRecord){
 if(record.status!=='SIGNED_OFF'||!record.close?.verified||!record.signoff||record.created_by===record.signoff.by)throw conflict();
 const c=record.close;
 return {pack_id:record.pack_id,company_id:record.company_id,organization_id:record.organization_id,period:record.period,
  revision:record.revision,version:record.version,status:'SIGNED_OFF',signoff_hash:record.signoff.pack_hash,signed_at:record.signoff.at,
  expires_at:record.signoff.at+365*86400000,identity:identity(record),source:c.source,prior:c.prior,
  accounts:c.accounts.map(({key,closing})=>({key,closing})),items:c.items};
}
function merged(rows:PackRecord[],points:Record<string,any>[]){
 for(const p of points){
  if(p.status!=='SIGNED_OFF'||!p.identity||rows.some(r=>r.pack_id===p.pack_id))continue;
  // History-only projection; never returned by get() or the detailed pack list.
  rows.push({...p,compact:p.identity,close:{verified:true,prior:p.prior,source:p.source,accounts:p.accounts,items:p.items},
   signoff:{pack_hash:p.signoff_hash,at:p.signed_at}} as unknown as PackRecord);
 }
 return rows;
}

export class HostPackStore implements PackStore {
  // A LocalStore can be injected (the emulator tests do); otherwise the app's local store is loaded on first use.
  private readonly injected?: LocalStore;
  constructor(injected?: LocalStore) { this.injected = injected; }
  private async db(): Promise<LocalStore> {
    if (this.injected) return this.injected;
    const {documents}=await import('./host-store');
    return documents();
  }
  async history(company:string){
    const db=await this.db();
    const points=await db.collection(CHECKPOINTS).where('company_id','==',company).get();
    return merged(await this.listByCompany(company),points.docs.map(d=>d.data()));
  }
  async confirmArchive(record:PackRecord,hash:string){
    const db=await this.db();
    await db.runTransaction(async tx=>{
      const snap=await tx.get(db.collection(PACKS).doc(record.pack_id));
      if(!snap.exists||snap.data()?.revision!==record.revision||snap.data()?.company_id!==record.company_id)throw conflict();
      tx.set(db.collection('finclose_archive_receipts').doc(record.pack_id),{company_id:record.company_id,revision:record.revision,hash,confirmed_at:Date.now()});
    });
  }
  async insert(record: PackRecord, input: string) {
    const db = await this.db();
    const batch = db.batch();
    if(record.close){
      const peers=await batch.get(db.collection(PACKS).where('company_id','==',record.company_id));
      if(peers.docs.some(d=>{const v=d.data();return v.expires_at>Date.now()&&v.period.start<=record.period.end&&v.period.end>=record.period.start&&(v.period.start!==record.period.start||v.period.end!==record.period.end||v.version>=record.version)}))throw conflict();
      const points=await batch.get(db.collection(CHECKPOINTS).where('company_id','==',record.company_id));
      for(const d of points.docs){
        const v=d.data();
        if(v.period.start===record.period.start&&v.period.end===record.period.end&&v.organization_id===record.organization_id)
          batch.delete(db.collection(CHECKPOINTS).doc(v.pack_id));
      }
    }
    batch.create(db.collection(PACKS).doc(record.pack_id), withTtl(record));
    batch.create(db.collection(INPUTS).doc(record.pack_id), withTtl({ pack_id: record.pack_id, company_id: record.company_id, input, expires_at: record.expires_at }));
    await batch.commit();
  }
  async get(packId: string) {
    const db = await this.db();
    const [meta, input] = await Promise.all([db.collection(PACKS).doc(safeId(packId)).get(), db.collection(INPUTS).doc(safeId(packId)).get()]);
    if (!meta.exists || !input.exists) return null;
    return { record: strip<PackRecord>(meta.data()!), input: String(input.data()!.input) };
  }
  async update(record: PackRecord, expectedRevision: number) {
    const db = await this.db();
    const ref = db.collection(PACKS).doc(record.pack_id);

    await db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      if (!snap.exists || (snap.data() as PackRecord).revision !== expectedRevision) throw conflict();
      const inputRef=db.collection(INPUTS).doc(record.pack_id);
      if(record.close&&record.status==='SIGNED_OFF'){
        const peers=await tx.get(db.collection(PACKS).where('company_id','==',record.company_id));
        const points=await tx.get(db.collection(CHECKPOINTS).where('company_id','==',record.company_id));
        const rows=merged(peers.docs.map(d=>strip<PackRecord>(d.data())),points.docs.map(d=>d.data())).filter(r=>r.expires_at>Date.now()&&r.status!=='SUPERSEDED');
        let current=record;
        while(current.close){
          if(rows.some(r=>r.pack_id!==current.pack_id&&r.period.start<=current.period.end&&r.period.end>=current.period.start))throw conflict();
          const end=new Date(Date.parse(current.period.start)-86400000).toISOString().slice(0,10);
          const prior=rows.filter(r=>r.period.end===end);
          if(!current.close.prior){if(prior.length)throw conflict();break}
          if(prior.length!==1||prior[0].status!=='SIGNED_OFF'||prior[0].organization_id!==record.organization_id||identity(prior[0])!==current.close.prior)throw conflict();
          current=prior[0];
        }
        tx.set(db.collection(CHECKPOINTS).doc(record.pack_id),checkpoint(record));
      }
      if(record.status==='SUPERSEDED'&&record.close?.verified)tx.delete(db.collection(CHECKPOINTS).doc(record.pack_id));
      if((snap.data() as PackRecord).expires_at!==record.expires_at){
        const input=await tx.get(inputRef);
        if(!input.exists||input.data()?.company_id!==record.company_id)throw conflict();
        tx.update(inputRef,{expires_at:record.expires_at,ttl_at:new Date(record.expires_at)});
      }
      tx.set(ref, withTtl(record));
    });
  }
  async listByCompany(companyId: string) {
    const snap = await (await this.db()).collection(PACKS).where('company_id', '==', companyId).orderBy('created_at', 'desc').get();
    return snap.docs.map(doc => strip<PackRecord>(doc.data()));
  }
  async listExpired(now: number, limit: number) {
    const snap = await (await this.db()).collection(PACKS).where('expires_at', '<', now).limit(limit).get();
    return snap.docs.map(doc => strip<PackRecord>(doc.data()));
  }
  async delete(packId: string) {
    const db = await this.db();
    const batch = db.batch();
    batch.delete(db.collection(PACKS).doc(safeId(packId)));
    batch.delete(db.collection(CHECKPOINTS).doc(safeId(packId)));
    batch.delete(db.collection(INPUTS).doc(safeId(packId)));
    await batch.commit();
  }
  async learnedRules(companyId: string) {
    const snap = await (await this.db()).collection(RULES).where('company_id', '==', companyId).limit(2000).get();
    return snap.docs.map(doc => doc.data().rule as LearnedRule);
  }
  async addLearnedRule(companyId: string, rule: LearnedRule) {
    const id = safeId(`${companyId}__${rule.direction}__${rule.merchant_key}`);
    await (await this.db()).collection(RULES).doc(id).set({ company_id: companyId, rule });
  }
  async deleteLearnedRules(companyId: string) {
    const db = await this.db();
    const snap = await db.collection(RULES).where('company_id', '==', companyId).get();
    const batch = db.batch();
    snap.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    return snap.size;
  }
  async accountOverrides(companyId: string) {
    const snap = await (await this.db()).collection(ACCOUNTS).doc(safeId(companyId)).get();
    return snap.exists ? (snap.data()!.overrides as AccountOverrides) : null;
  }
  async setAccountOverrides(companyId: string, overrides: AccountOverrides | null) {
    const ref = (await this.db()).collection(ACCOUNTS).doc(safeId(companyId));
    if (overrides && Object.keys(overrides).length) await ref.set({ company_id: companyId, overrides });
    else await ref.delete();
  }
}

import {randomBytes,randomUUID,createCipheriv,createDecipheriv,createHmac} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import process from 'node:process';

// Only the application server can open this store. Route-level membership checks remain mandatory.
type Row=Record<string,any>;
function open(){
 const dir=process.env.FINBUKS_PRIVATE_ROOT;
 if(!dir||!isAbsolute(dir)||!statSync(dir).isDirectory())throw Error('private store unavailable');
 const path=join(dir,'key');
 for(const f of [dir,path])if(process.platform!=='win32'&&(statSync(f).mode&0o077))throw Error('private permissions required');
 const key=readFileSync(path);
 if(key.length!==32)throw Error('invalid key');
 const {DatabaseSync}=(process as any).getBuiltinModule('node:sqlite') as any;
 const db=new DatabaseSync(join(dir,'application.sqlite'));
 db.exec('PRAGMA busy_timeout=3000;PRAGMA secure_delete=ON;CREATE TABLE IF NOT EXISTS records(k TEXT PRIMARY KEY,version INTEGER NOT NULL,body BLOB NOT NULL);CREATE TABLE IF NOT EXISTS identity(id INTEGER PRIMARY KEY,proof TEXT)');
 const digest=(k:string)=>createHmac('sha256',key).update('records:'+k).digest('hex');
 db.prepare('INSERT OR IGNORE INTO identity VALUES(1,?)').run(digest('proof'));
 if(db.prepare('SELECT proof FROM identity WHERE id=1').get().proof!==digest('proof')){db.close();throw Error('key mismatch')}
 function load(k:string){
  const row=db.prepare('SELECT * FROM records WHERE k=?').get(digest(k));
  if(!row)return {version:0,value:{} as Row};
  const b=Buffer.from(row.body),d=createDecipheriv('aes-256-gcm',key,b.subarray(0,12));
  d.setAAD(Buffer.from(k+':'+row.version));d.setAuthTag(b.subarray(12,28));
  return {version:Number(row.version),value:JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString()) as Row};
 }
 function capped(name:string,max:number){
  const limit=Number(process.env[name]??max);
  if(!Number.isSafeInteger(limit)||limit<=0||limit>max)throw Error('invalid storage limit');
  return limit;
 }
 const totalLimit=capped('FINBUKS_STORE_BYTES',256*1024*1024);
 const companyLimit=capped('FINBUKS_COMPANY_BYTES',32*1024*1024);
 const exceeded=()=>{throw Object.assign(Error('storage quota exceeded'),{status:413})};
 function save(k:string,version:number,value:Row){
  if(k==='docs'){
   const usage=new Map<string,number>();
   for(const group of Object.values(value))for(const item of Object.values(group as Row)){
    if(typeof item?.company_id!=='string')continue;
    const size=(usage.get(item.company_id)||0)+Buffer.byteLength(JSON.stringify(item));
    if(size>companyLimit)exceeded();
    usage.set(item.company_id,size);
   }
  }
  const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);
  c.setAAD(Buffer.from(k+':'+(version+1)));
  const bytes=Buffer.concat([c.update(JSON.stringify(value)),c.final()]);
  const body=Buffer.concat([iv,c.getAuthTag(),bytes]);
  db.exec('BEGIN IMMEDIATE');
  try{
  const used=db.prepare('SELECT coalesce(sum(length(body)),0) AS n FROM records WHERE k<>?').get(digest(k)).n;
  if(used+body.length>totalLimit)exceeded();
  const result=version?db.prepare('UPDATE records SET version=?,body=? WHERE k=? AND version=?').run(version+1,body,digest(k),version)
    :db.prepare('INSERT OR IGNORE INTO records VALUES(?,1,?)').run(digest(k),body);
  if(result.changes!==1)throw Object.assign(Error('store conflict, retry'),{status:409,conflict:true});
  db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error}
 }
 return {load,save,drop:(k:string)=>db.prepare('DELETE FROM records WHERE k=?').run(digest(k))};
}
let instance:ReturnType<typeof open>|undefined;
function store(){return instance??=open()}
export function ready(){try{store();return true}catch{return false}}
function parts(path:string){
 const keys=path.split('/').filter(Boolean);
 if(keys.some(k=>['.','..','constructor','__proto__','prototype'].includes(k)||k.includes('\0')))throw Error('unsafe path');
 return keys;
}
function read(root:Row,path:string){
 let value:any=root;
 for(const k of parts(path))value=value&&Object.prototype.hasOwnProperty.call(value,k)?value[k]:null;
 return value??null;
}
class Increment{amount:number;constructor(n:number){this.amount=n}}
export const ServerValue={increment:(n:number)=>new Increment(n)};
function write(root:Row,path:string,value:any){
 const keys=parts(path),last=keys.pop();
 if(!last||value===undefined)throw Error('invalid mutation');
 let node=root;
 for(const key of keys)node=node[key]??={};
 if(value===null)delete node[last];
 else node[last]=value instanceof Increment?Number(node[last]||0)+value.amount:value;
}
function change(k:string,fn:(root:Row)=>void){
 const {version,value}=store().load(k);fn(value);store().save(k,version,value);
}
function snapshot(v:any){return {val:()=>v,exists:()=>v!=null}}
class Ref {
 path:string;key:string;field='';min:any;max:any;first=0;last=0;
 constructor(path:string){this.path=path;this.key=parts(path).at(-1)||''}
 child(key:string){return new Ref(this.path+'/'+key)}
 push(){return this.child(Date.now().toString(36)+'-'+randomUUID())}
 orderByKey(){return this}
 orderByChild(field:string){this.field=field;return this}
 equalTo(x:any){this.min=x;this.max=x;return this}
 startAt(x:any){this.min=x;return this}
 endAt(x:any){this.max=x;return this}
 limitToFirst(x:number){this.first=x;return this}
 limitToLast(x:number){this.last=x;return this}
 async once(event:'value'){
  let v=read(store().load('tree').value,this.path);
  if(v&&(this.field||this.first||this.last||this.min!==undefined||this.max!==undefined)){
   const field=(key:string)=>this.field?read(v[key],this.field):key;
   let keys=Object.keys(v).filter(k=>(this.min===undefined||field(k)>=this.min)&&(this.max===undefined||field(k)<=this.max)).sort((a,b)=>field(a)<field(b)?-1:field(a)>field(b)?1:0);
   if(this.first)keys=keys.slice(0,this.first);
   if(this.last)keys=keys.slice(-this.last);
   v=keys.length?Object.fromEntries(keys.map(k=>[k,v[k]])):null;
  }
  return snapshot(v);
 }
 async set(v:any){change('tree',root=>write(root,this.path,v))}
 async remove(){return this.set(null)}
 async update(data:Row){change('tree',root=>{for(const [key,value] of Object.entries(data))write(root,this.path+'/'+key,value)})}
 async transaction(fn:(v:any)=>any){
  const {version,value}=store().load('tree'),old=read(value,this.path),next=fn(old);
  if(next===undefined)return {committed:false,snapshot:snapshot(old)};
  write(value,this.path,next);store().save('tree',version,value);
  return {committed:true,snapshot:snapshot(next)};
 }
}
export const tree={ref:(path='')=>new Ref(path)};
export const bucket={
 async getMetadata(){store();return [{name:'private'}]},
 file(path:string){
  if(!parts(path).length)throw Error('invalid filename');
  const k='object:'+path;
  return {
   async save(data:Buffer,options?:Row){change(k,r=>{r.bytes=data.toString('base64');r.metadata=options?.metadata||{}})},
   async setMetadata(metadata:Row){change(k,r=>{if(r.bytes===undefined)throw Error('missing file');r.metadata={...r.metadata,...metadata}})},
   async download(){const r=store().load(k);if(!r.version)throw Error('missing file');return [Buffer.from(r.value.bytes,'base64')]},
   async delete(options?:Row){store().drop(k)},
   async exists(){return [!!store().load(k).version]}
  }
 }
};
class Doc {
 path:string;id:string;
 constructor(path:string){this.path=path;this.id=parts(path).at(-1)!}
 collection(key:string){return new Collection(this.path+'/'+key)}
 snap(root:Row){const v=read(root,this.path);return {id:this.id,ref:this,exists:v!==null,data:()=>v,get:(field:string)=>v?.[field]}}
 async get(){return this.snap(store().load('docs').value)}
 async set(value:Row,opts?:Row){change('docs',root=>mutate(root,this,'set',value,opts))}
 async create(value:Row){change('docs',root=>mutate(root,this,'create',value))}
 async update(value:Row){change('docs',root=>mutate(root,this,'update',value))}
 async delete(){change('docs',root=>write(root,this.path,null))}
}
function mutate(root:Row,doc:Doc,op:string,value:Row,opts?:Row){
 const prev=read(root,doc.path);
 if(op==='create'&&prev!==null)throw Object.assign(Error('already exists'),{code:6});
 if(op==='update'&&prev===null)throw Error('missing record');
 write(root,doc.path,op==='update'||opts?.merge?{...prev,...value}:value);
}
class Collection{
 path:string;filters:((row:Row)=>boolean)[]=[];max=Infinity;sort='';direction=1;
 constructor(path:string){this.path=path}
 doc(id:string=randomUUID()){if(!id||id.includes('/'))throw Error('invalid document id');return new Doc(this.path+'/'+id)}
 where(key:string,op:string,val:any){
  if(!['==','<'].includes(op))throw Error('unsupported operator');
  this.filters.push(row=>op==='=='?row[key]===val:row[key]<val);return this
 }
 orderBy(key:string,dir='asc'){this.sort=key;this.direction=dir==='desc'?-1:1;return this}
 limit(n:number){this.max=n;return this}
 snap(root:Row){
  const rows=read(root,this.path)||{};
  const ids=Object.keys(rows).filter(id=>this.filters.every(fn=>fn(rows[id])));
  if(this.sort)ids.sort((a,b)=>this.direction*(rows[a][this.sort]<rows[b][this.sort]?-1:rows[a][this.sort]===rows[b][this.sort]?0:1));
  const docs=ids.slice(0,this.max).map(id=>this.doc(id).snap(root));
  return {docs,empty:!docs.length,size:docs.length};
 }
 async get(){return this.snap(store().load('docs').value)}
}
class Batch {
 state=store().load('docs');
 async get<T extends Doc|Collection>(ref:T):Promise<ReturnType<T['snap']>>{return ref.snap(this.state.value) as ReturnType<T['snap']>}
 set(d:Doc,v:Row,o?:Row){mutate(this.state.value,d,'set',v,o);return this}
 create(d:Doc,v:Row){mutate(this.state.value,d,'create',v);return this}
 update(d:Doc,v:Row){mutate(this.state.value,d,'update',v);return this}
 delete(d:Doc){write(this.state.value,d.path,null);return this}
 async commit(){store().save('docs',this.state.version,this.state.value)}
}
export class DocumentStore {
 collection(key:string){return new Collection(key)}
 batch(){return new Batch()}
 async runTransaction<T>(fn:(t:Batch)=>Promise<T>):Promise<T>{
  // Retry only storage revision conflicts. Domain errors must retain their original meaning.
  for(let attempt=0;;attempt++){
   const t=this.batch(),out=await fn(t);
   try{await t.commit();return out}catch(e){
    if(!(e as {conflict?:boolean}).conflict||attempt>=7)throw e;
   }
  }
 }
}
export const documents=()=>new DocumentStore();


export function sessionStart(id:string,emailKey:string){
 const token=randomBytes(32).toString('hex');
 change('sessions',root=>{
  for(const [k,item] of Object.entries(root))if(item.expires<=Date.now())delete root[k];
  root[token]={id,emailKey,expires:Date.now()+8*3600000,epoch:read(store().load('tree').value,'finclose_lab_users/'+emailKey)?.epoch||0};
 });
 return token;
}
export function sessionRead(token?:string){
 if(!token||! /^[a-f0-9]{64}$/.test(token))return null;
 const row=store().load('sessions').value[token];
 if(!row||row.expires<=Date.now())return null;
 const user=read(store().load('tree').value,'finclose_lab_users/'+row.emailKey);
 if(user?.user_id!==row.id||user.status!=='ACTIVE'||user.email_verified!==true||(user.epoch||0)!==row.epoch)return null;
 return {user_id:String(user.user_id),email:String(user.email),name:String(user.name),email_verified:true};
}
export function sessionEnd(token?:string){
 if(token&&/^[a-f0-9]{64}$/.test(token))change('sessions',root=>{delete root[token]});
}

// A revision conflict aborts the cleanup. Never delete from a stale list.
export function cleanExpiredHostRows(now=Date.now()){
 const db=store();
 const totals={sessions:0,limits:0,packs:0};
 const expired=(t:unknown)=>typeof t==='number'&&Number.isSafeInteger(t)&&t>0&&t<now;
 const sessions=db.load('sessions');
 for(const [id,row] of Object.entries(sessions.value)){
  if(expired(row.expires)){delete sessions.value[id];totals.sessions++}
 }
 if(totals.sessions)db.save('sessions',sessions.version,sessions.value);
 const docs=db.load('docs'),root=docs.value;
 const rates:Row=root.finclose_prod_rate_limits||{};
 for(const [id,row] of Object.entries(rates)){
  if(expired(row.expires_at)){delete rates[id];totals.limits++}
 }
 const packs:Row=root.finclose_prod_review_packs||{},inputs:Row=root.finclose_prod_review_pack_inputs||{};
 for(const [id,row] of Object.entries(packs)){
  const input=inputs[id];
  if(!input||row.pack_id!==id||input.pack_id!==id||!row.company_id||row.company_id!==input.company_id)continue;
  if(expired(row.expires_at)&&expired(input.expires_at)&&row.expires_at===input.expires_at){
   delete packs[id];delete inputs[id];totals.packs++;
  }
 }
 if(totals.packs||totals.limits)db.save('docs',docs.version,root);
 return totals;
}

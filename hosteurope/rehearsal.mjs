import {createHash} from 'node:crypto';
import {scan} from './vault.mjs';
import {requireValue as check} from './review.mjs';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const kinds=['auth','company','membership','pack','job','file'];
export function manifest(rows){
 check(Array.isArray(rows)&&rows.length<=500,'record count');
 const groups={};
 for(const kind of kinds){
  const group=rows.filter(r=>r.kind===kind);
  check(group.length>0,'missing collection');
  groups[kind]={count:group.length,sha256:hash(group)};
 }
 return {groups,total:rows.length,sha256:hash(rows)};
}
export function restoreBundle(v,token,rows,expected){
 const tenant=v.scope(token);
 check(hash(manifest(rows))===hash(expected),'manifest mismatch');
 const ids=new Set();
 for(const r of rows){
  check(kinds.includes(r.kind)&&r.tenant===tenant&&/^synthetic-[a-z0-9-]+$/.test(r.id)&&!ids.has(r.id),'unexpected record');
  ids.add(r.id);
  check(Object.keys(r).sort().join(',')==='company,id,kind,owner,tenant,value'&&
   /^synthetic-[a-z0-9-]+$/.test(r.value),'synthetic fixture only');
 }
 const owner=rows.find(r=>r.kind==='auth').id,company=rows.find(r=>r.kind==='company').id;
 check(['auth','company','membership'].every(k=>expected.groups[k].count===1)&&
  rows.every(r=>r.owner===owner&&r.company===company),'orphan record');
 check(!v.list(token,'rehearsal').length,'duplicate import');
 return v.put(token,'rehearsal',{rows,expected});
}
export function exportBundle(v,token,id){
 const {rows,expected}=v.get(token,'rehearsal',id);
 check(hash(manifest(rows))===hash(expected),'manifest mismatch');
 return rows;
}
export async function quarantine(v,token,bytes,scanner=scan){
 check(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=16384,'size');
 const id=v.put(token,'quarantine',{bytes:bytes.toString('base64')});
 const stored=Buffer.from(v.get(token,'quarantine',id).bytes,'base64');
 await scanner(Buffer.from(stored));
 check(stored.equals(bytes),'bytes changed');
 return stored;
}

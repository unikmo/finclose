// Offline only. Never opens an existing database. No transport, external SDK or client sessions.
import {createHash,randomBytes} from 'node:crypto';
import {mkdirSync,writeFileSync,readFileSync,statSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tree,documents,bucket} from '../../lib/host-store.ts';
const [source,manifest,destination]=process.argv.slice(2);
function check(ok){if(!ok)throw Error('Reconciliation failed; discard isolated candidate only after investigation')}
const hash=data=>createHash('sha256').update(data).digest('hex');
const raw=readFileSync(source);
const expected=JSON.parse(readFileSync(manifest,'utf8'));
check(expected.sha256===hash(raw));
const bundle=JSON.parse(raw.toString('utf8'));
const keys=['accounts','tree','documents','files'];
check(Object.keys(bundle).sort().join()===keys.sort().join());
for(const k of keys)check(Array.isArray(bundle[k])&&bundle[k].length===expected[k]);
const ids=new Set(),emails=new Set(),paths=new Set();
function unique(path){check(!paths.has(path));paths.add(path)}
function valid(key){return typeof key==='string'&&/^[A-Za-z0-9_-]{1,160}$/.test(key)&&!['__proto__','constructor','prototype'].includes(key)}
for(const a of bundle.accounts){
 check(valid(a.uid)&&!ids.has(a.uid)&&typeof a.email==='string'&&/^[a-z0-9_-]+@example\.invalid$/.test(a.email)&&!emails.has(a.email));
 ids.add(a.uid);emails.add(a.email);
}
for(const r of bundle.tree){
 check(['finclose_organizations','finclose_companies','finclose_audit_events'].includes(r.table)&&valid(r.id)&&ids.has(r.data?.owner_user_id));
 unique('tree/'+r.table+'/'+r.id);
}
const companies=new Map(bundle.tree.filter(r=>r.table==='finclose_companies').map(r=>[r.id,r.data.owner_user_id]));
for(const r of bundle.documents){
 check(['finclose_prod_review_packs','finclose_prod_review_pack_inputs','finclose_prod_documents'].includes(r.collection)&&valid(r.id)&&ids.has(r.data?.owner_user_id)&&companies.get(r.data.company_id)===r.data.owner_user_id);
 unique('docs/'+r.collection+'/'+r.id);
}
const refs=new Map(bundle.documents.filter(r=>r.collection==='finclose_prod_documents').map(r=>[r.data.storage_path,r.data]));
for(const file of bundle.files){
 const ref=refs.get(file.path);
 check(ref&&file.path.startsWith(ref.company_id+'/')&&file.path.split('/').every(valid)&&hash(Buffer.from(file.base64,'base64'))===ref.sha256);
 unique('files/'+file.path);refs.delete(file.path);
}
check(refs.size===0);
process.umask(0o077);
process.env.FINBUKS_PRIVATE_ROOT=resolve(destination);
mkdirSync(destination,{mode:0o700});
writeFileSync(join(destination,'key'),randomBytes(32),{flag:'wx',mode:0o600});
const updates={};
for(const a of bundle.accounts){
 // Preserve source identity as disabled evidence. Never issue a new password or silently enable access.
 updates['finclose_lab_users/'+hash(a.email)]={user_id:a.uid,email:a.email,name:a.name,status:'MIGRATION_HOLD',email_verified:false,legacy:a};
}
for(const row of bundle.tree)updates[row.table+'/'+row.id]=row.data;
await tree.ref().update(updates);
const db=documents();
const batch=db.batch();
for(const row of bundle.documents)batch.create(db.collection(row.collection).doc(row.id),row.data);
await batch.commit();
for(const file of bundle.files)await bucket.file(file.path).save(Buffer.from(file.base64,'base64'));
for(const [path,row] of Object.entries(updates))check(hash(JSON.stringify((await tree.ref(path).once('value')).val()))===hash(JSON.stringify(row)));
for(const r of bundle.documents)check(hash(JSON.stringify((await db.collection(r.collection).doc(r.id).get()).data()))===hash(JSON.stringify(r.data)));
for(const f of bundle.files)check((await bucket.file(f.path).download())[0].toString('base64')===f.base64);
check(statSync(join(destination,'application.sqlite')).size>0);
console.log('Reconciled synthetic bundle. All identities disabled.',expected.accounts,expected.tree,expected.documents,expected.files);

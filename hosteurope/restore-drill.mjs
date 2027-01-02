// Offline drill only. New temporary roots, synthetic records, no access to a configured live store.
import {mkdtempSync,mkdirSync,copyFileSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash,randomBytes} from 'node:crypto';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
process.umask(0o077);
const root=mkdtempSync(resolve(tmpdir(),'fb-drill-'));
const hash=b=>createHash('sha256').update(b).digest('hex');
try{
 const src=resolve(root,'source'),dst=resolve(root,'restored'),backup=resolve(root,'snapshot');
 for(const dir of [src,dst])mkdirSync(dir,{mode:0o700});
 writeFileSync(resolve(src,'key'),randomBytes(32),{mode:0o600});
 const run=(dir,code)=>{
  const child=spawnSync(process.execPath,['--experimental-strip-types','--input-type=module','-e',
   "import {tree} from './lib/host-store.ts';const ref=tree.ref('drill/account');"+code],
   {env:{FINBUKS_PRIVATE_ROOT:dir},encoding:'utf8'});
  assert.equal(child.status,0,'isolated database check failed');
  return hash(child.stdout);
 };
 const read="console.log(JSON.stringify((await ref.once('value')).val()))";
 const originalHash=run(src,"await ref.set({owner:'synthetic_owner_94',balance:123});"+read);
 const file=resolve(src,'application.sqlite');
 const data=readFileSync(file);
 assert.ok(data.length>0&&!data.includes('synthetic_owner_94'));
 copyFileSync(file,backup);
 const backupSha256=hash(readFileSync(backup));
 assert.equal(hash(data),backupSha256);
 copyFileSync(backup,resolve(dst,'application.sqlite'));
 copyFileSync(resolve(src,'key'),resolve(dst,'key'));
 const restoredHash=run(dst,read);
 assert.equal(originalHash,restoredHash);
 assert.equal(restoredHash,hash(JSON.stringify({owner:'synthetic_owner_94',balance:123})+'\n'));
 run(dst,"const db=new (process.getBuiltinModule('node:sqlite').DatabaseSync)(process.env.FINBUKS_PRIVATE_ROOT+'/application.sqlite',{readOnly:true});if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error();db.close()");
 console.log(JSON.stringify({synthetic:true,backupSha256,originalHash,restoredHash,integrity:'ok'}));
}finally{rmSync(root,{recursive:true,force:true})}

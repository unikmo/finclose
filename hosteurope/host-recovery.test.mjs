import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,copyFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {DatabaseSync} from 'node:sqlite';

test('synthetic concurrent writers and encrypted SQLite snapshot with separate key recovery',async()=>{
 const tmp=()=>mkdtempSync(join(tmpdir(),'finbuks-recovery-'));
 const root=tmp(),restore=tmp(),wrong=tmp(),key=randomBytes(32);
 for(const dir of [root,restore,wrong])writeFileSync(join(dir,'key'),dir===wrong?randomBytes(32):key,{mode:0o600});
 const run=(dir,body)=>promisify(execFile)(process.execPath,['--experimental-strip-types','--input-type=module','-e',
   "import {tree,bucket} from './lib/host-store.ts';"+body],
   {env:{FINBUKS_PRIVATE_ROOT:dir,PATH:process.env.PATH},cwd:new URL('../',import.meta.url),timeout:20000});
 await run(root,"await tree.ref('count').set(0);await bucket.file('qa/item').save(Buffer.from('synthetic-marker'));");
 await Promise.all([1,2,3].map(()=>run(root,`
  for(let n=0;n<10;n++){
    for(let retry=0;;retry++){
      try {await tree.ref('count').transaction(x=>x+1);break}
      catch(e){if(!e.conflict||retry>=30)throw e;await new Promise(r=>setTimeout(r,5))}
    }
  }`)));
 const frozen=join(restore,'application.sqlite');
 const db=new DatabaseSync(join(root,'application.sqlite'));
 try{db.prepare('VACUUM INTO ?').run(frozen)}finally{db.close()}
 assert.ok(!readFileSync(frozen).includes('synthetic-marker'));
 copyFileSync(frozen,join(wrong,'application.sqlite'));
 await run(root,"await tree.ref('count').set(31)");
 const verify="console.log((await tree.ref('count').once('value')).val(),(await bucket.file('qa/item').download())[0].toString())";
 assert.equal((await run(restore,verify)).stdout.trim(),'30 synthetic-marker');
 assert.equal((await run(root,verify)).stdout.trim(),'31 synthetic-marker');
 await assert.rejects(run(wrong,verify),/key mismatch/);
});

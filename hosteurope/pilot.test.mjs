import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {openVault} from './vault.mjs';
import {pilot} from './pilot.mjs';
test('synthetic entry through HTTP, session isolation, path/type/size stops and missing FX',async()=>{
 const vault=openVault(mkdtempSync(join(tmpdir(),'fb-')),randomBytes(32));
 const app=pilot(vault,'http://127.0.0.1:19364');
 await new Promise(r=>app.listen(19364,'127.0.0.1',r));
 try{
 const origin='http://127.0.0.1:19364';
 const call=(action,input,cookie='',from=origin)=>fetch(origin+'/'+action,{method:'POST',headers:{origin:from,'Content-Type':'application/json',cookie},body:JSON.stringify(input)});
 const account=async name=>(await call('register',{email:name+'@example.invalid',password:randomBytes(20).toString('hex')})).headers.get('set-cookie').split(';')[0];
 const a=await account('owner1'),b=await account('owner2');
 const input={name:'synthetic.csv',mime:'text/csv',base:'USD',csv:'date,amount,currency,counterparty,description\n2026-04-01,12.00,USD,SYNTHETIC,payroll\n',ledger:[{ledger_id:'test-1',date:'2026-04-01',currency:'USD',amount_cents:1200}]};
 assert.equal((await call('prepare',input,a,'https://elsewhere.invalid')).status,400);
 const pack=await (await call('prepare',input,a)).json();
 assert.equal(pack.rows[0].matched,true);
 assert.equal((await call('export',pack,b)).status,400);
 assert.match(await (await call('export',pack,a)).text(),/1200/);
 const fx=await (await call('prepare',{...input,base:'GEL'},a)).json();
 assert.equal(fx.rows[0].issue,'missing dated rate');
 assert.equal((await call('export',fx,a)).status,400);
 for(const invalid of [{name:'../synthetic.csv'},{mime:'image/png'},{csv:'x'.repeat(70000)},{csv:input.csv.replace('payroll','=BAD')},{csv:'PK\u0000'}])assert.equal((await call('prepare',{...input,...invalid},a)).status,400);
 await call('logout',{},a);assert.equal((await call('export',pack,a)).status,400);
 }finally{app.close();vault.close()}
});

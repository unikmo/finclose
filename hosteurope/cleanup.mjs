import {cleanExpiredHostRows} from '../lib/host-store.ts';
import {readFileSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
if(process.argv[2]!=='--expire' || !process.env.FINBUKS_PRIVATE_ROOT) throw Error('explicit private root and --expire required');
function read(name){
 const p='/etc/finbuks/'+name,st=lstatSync(p);
 if(st.uid!==0||!st.isFile()||st.mode&0o022||st.nlink!==1)throw Error('unsafe retention configuration');
 return readFileSync(p);
}
let controls;
if(process.env.FINBUKS_PRIVATE_ROOT==='/var/lib/finbuks'){
 const policy=JSON.parse(read('retention-policy.json'));
 if(policy.version!==2||policy.detailMonthsUTC!==2||policy.checkpointDays!==365)throw Error('policy mismatch');
 const hash=createHash('sha256').update(read('retention-policy.json')).digest('hex');
 if(hash!==read('retention-approved').toString().trim())throw Error('retention decision missing');
 controls=JSON.parse(read('retention-controls.json'));
}
console.log(JSON.stringify(cleanExpiredHostRows(Date.now(),controls)));

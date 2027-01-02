// Read-only daily warning, no signing or extension.
import {readFileSync,existsSync} from 'node:fs';
const path='/etc/finbuks/certificate.json';
if(!existsSync(path))console.log('Preview only. No CSV certificate installed.');
else{
 const c=JSON.parse(readFileSync(path,'utf8'));
 if(!Number.isSafeInteger(c.expires)||!Number.isSafeInteger(c.issued))throw Error('Invalid certificate clock');
 let due=c.expires;
 for(const check of Object.keys(c.reports)){
  if(!/^[a-zA-Z]+$/.test(check))throw Error('Invalid report name');
  const {checked}=JSON.parse(readFileSync('/etc/finbuks/evidence/'+check+'.json','utf8'));
  if(!Number.isSafeInteger(checked))throw Error('Review missing evidence');
  due=Math.min(due,checked+604800000);
 }
 if(due<=Date.now()+172800000)throw Error('Independent Finbuks CSV release review due within 48 hours or expired');
 console.log('Certificate maintenance window checked. This is not release authorization.');
}

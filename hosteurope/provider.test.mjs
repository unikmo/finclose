import test from 'node:test';
import assert from 'node:assert/strict';
import {datevBuchungsstapel} from '../lib/datev-export.ts';
import {standardVatRate} from '../lib/jurisdictions.ts';
import {rules} from './review.mjs';
test('check standard domestic rule windows against existing suggestions',()=>{
 for (const code of ['EE','DE','GB']){
  const rule=rules[code];
  assert.equal(standardVatRate(code,rule.from),rule.bps/100);
 }
});
test('DATEV format 700/21 v13 draft is shorter than published example; no native approval',()=>{
 const file=datevBuchungsstapel({balanced:true,lines:[]},{consultant_number:'1001',client_number:'10001',fiscal_year_start:'2026-01-01',generated_at:new Date('2026-04-30'),label:'QA'});
 const header=file.split('\r\n')[0].split(';');
 assert.deepEqual(header.slice(0,5),['"EXTF"','700','21','"Buchungsstapel"','13']);
 assert.equal(header.length,22);
 assert.ok(header.length<31,'Recheck current official header and partner acceptance');
});

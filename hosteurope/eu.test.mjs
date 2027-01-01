import {test} from 'node:test';
import assert from 'node:assert/strict';
import {liability,rules} from './review.mjs';
test('EU references never authorize automatic VAT or cross-border treatment',()=>{
 for(const [market,rate] of Object.entries({AT:2000,BE:2100,DK:2500,ES:2100,FI:2550,FR:2000,IE:2300,IT:2200,LT:2100,LV:2100,NL:2100,PL:2300,PT:2300,SE:2500})){
  for(const domestic of [true,false]){
   const result=liability({market,period:'2026-07',sales:[{id:'doc',date:'2026-07-13',currency:rules[market].currency,
    net:10000,collected:rate,domestic,category:'standard-domestic',invoice:'invoice',decision:'document',registered:true,marketplace:false}],remittances:[]});
   assert.equal(result.review,true);
   assert.equal(result.expected,null);
   assert.equal(result.rows[0].referenceOnly,domestic?rate:null);
  }
 }
});

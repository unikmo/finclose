import test from 'node:test';
import assert from 'node:assert/strict';
import {validateStatement,boundedJsonText} from '../lib/strict-statement.ts';

test('strict import permits signed amounts and quoted delimiters',()=>{
  validateStatement('\ufeffdate,amount,memo\r\n2026-11-01,-10.50,"a, ""b"""\r\n');
  validateStatement('date;amount\n2026-11-01;"+10,50"');
});
test('strict import rejects structural ambiguity, binary, formula and excessive fields',()=>{
  for(const bad of ['=1+1',' +CMD','@link','-1+1','" =X"','\u200b＝2','"abc','"a"a','a"b','a,b','a\0','\ufffd','a'.repeat(8193)])
    assert.throws(()=>validateStatement('date,memo\n2026-11-01,'+bad));
  for(const bad of ['%PDF-1.4,a\n1,2','a,b\n'+'1,2\n'.repeat(20001),'a,b\n1,'+'ü'.repeat(1000000)])
    assert.throws(()=>validateStatement(bad));
});
test('HTTP JSON enforces MIME, streaming byte cap and fatal UTF-8 decoding',async()=>{
  const req=(body:BodyInit,type='application/json')=>new Request('https://fixture.invalid',{method:'POST',headers:{'content-type':type},body});
  assert.equal(await boundedJsonText(req('{}'),2),'{}');
  await assert.rejects(boundedJsonText(req('{}','text/plain'),2),{status:415});
  await assert.rejects(boundedJsonText(req('€'),2),{status:413});
  await assert.rejects(boundedJsonText(req(new Uint8Array([255])),2),{status:400});
});

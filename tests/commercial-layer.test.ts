import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sampleRecords, sampleStatus, filterSamples, euro } from '../lib/sample-reconciliation';
import sitemap from '../app/sitemap';

test('sample reconciliation is synthetic and balances to the cent', () => {
  for (const record of sampleRecords) {
    assert.equal(record.lines.reduce((a, l) => a + l.debit, 0), record.lines.reduce((a, l) => a + l.credit, 0));
    assert.ok(record.lines.every(l => Number.isInteger(l.debit) && Number.isInteger(l.credit) && (l.debit === 0 || l.credit === 0)));
  }
  assert.equal(filterSamples('all').length, 2);
  assert.equal(filterSamples('matched')[0].id, 'stripe');
  assert.equal(filterSamples('review')[0].id, 'aws');
  assert.equal(sampleStatus.matched, 'Auto-Matched');
  assert.equal(sampleStatus.review, 'Needs Review (Reverse-Charge VAT)');
  assert.equal(euro(89000), '€890.00');
  const preview = readFileSync('app/reconciliation-preview.tsx', 'utf8');
  assert.doesNotMatch(preview, /fetch\(|type="file"|\/api\//);
  assert.match(preview, /Illustrative output only/);
});

test('commercial plans and security disclosures are explicit', () => {
  const page = readFileSync('app/pricing/page.tsx','utf8');
  for (const value of ['€39','€349/year','€89','€799/year','€199','+€15/entity/month','250 transactions/month','1,500 transactions/month','20% recurring partner referral commission']) assert.ok(page.includes(value), value);
  assert.match(page, /does not collect payment/);
  assert.ok(sitemap().some(r => r.url === 'https://finbuks.com/pricing'));
  const trust = readFileSync('app/security-strip.tsx','utf8');
  assert.match(trust, /EU-only servers/);
  assert.match(trust, /Deployment target/);
  assert.match(trust, /GDPR compliance/);
  assert.match(trust, /Review required/);
  assert.match(trust, /No unapproved ledger posts/);
  assert.match(trust, /Full production audit coverage needs verification/);
});

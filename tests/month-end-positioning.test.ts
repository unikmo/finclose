import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(path, 'utf8');

test('public homepage presents the three-step month-end prep layer', () => {
  const page = read('app/page.tsx');
  assert.match(page, /<h1>The AI Month-End Prep Layer for EU Accounting<\/h1>/);
  assert.match(page, /without replacing your existing ledger/);
  assert.match(page, /1\. Collect & Chase Missing Receipts/);
  assert.match(page, /2\. Reconcile Bank Feeds, Gateways & EU VAT/);
  assert.match(page, /3\. Export Audit-Ready Package to DATEV \/ SmartAccounts \/ Lexoffice/);
  assert.match(page, /href="#payroll-payout-reconciliation"/);
  assert.match(page, /id="payroll-payout-reconciliation"/);
  assert.match(page, /href="#accounting-firms"/);
  assert.match(page, /id="accounting-firms"/);
  assert.match(page, /Steuerberater/);
  assert.match(page, /subject to validation/);
  assert.doesNotMatch(page, /Payroll\s*\(Coming Soon\)|href="\/start\/payroll"/i);
});

test('public routes preserve review, provider and payroll boundaries', () => {
  const start = read('app/start/[service]/page.tsx');
  const onboarding = read('app/start/[service]/ServiceOnboarding.tsx');
  const faq = read('app/faq/page.tsx');
  const footer = read('app/site-footer.tsx');
  assert.match(start, /new Set\(\['balance-books', 'do-bookkeeping'\]\)/);
  assert.match(onboarding, /Add current sources without switching ledgers/);
  assert.match(onboarding, /summary journals rather than employee-level payroll data/);
  assert.match(faq, /Automated payroll-specific matching is subject to pilot validation/);
  assert.match(footer, /No automatic filing, payment or external posting/);
  assert.match(footer, /href="\/#accounting-firms"/);
});

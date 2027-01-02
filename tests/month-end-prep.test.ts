import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveOnboardingPreset, ONBOARDING_PRESETS, onboardingHref } from '../lib/onboarding-presets';
import { sampleRecords, sampleStatus } from '../lib/sample-reconciliation';
import { solutionDirectory, solutions } from '../app/solutions-data';
import sitemap from '../app/sitemap';

const read = (path: string) => readFileSync(path, 'utf8');
const HERO = 'The AI Month-End Prep Layer for Freelancers, Solo Founders & Small Businesses';
const SUB = 'Finbuks sits on top of your existing ledger. Match payments to receipts, flag exceptions and send your accountant a pack for sign-off.';
const MARKETING_FILES = [
  'app/page.tsx',
  'app/how-it-works/page.tsx',
  'app/pricing/page.tsx',
  'app/e-residency/page.tsx',
  'app/germany/page.tsx',
  'app/uk/page.tsx',
  'app/cross-border/page.tsx',
  'app/partners/page.tsx',
  'app/faq/page.tsx',
  'app/site-footer.tsx',
  'app/marketing-nav.tsx',
  'app/solutions-menu.tsx',
  'app/solutions-data.ts',
  'app/solution-landing.tsx',
  'app/security-strip.tsx',
  'app/reconciliation-preview.tsx',
  'app/sitemap.ts',
  'app/finbuks-wordmark.tsx'
];

test('homepage and how-it-works use the exact month-end positioning copy', () => {
  const home = read('app/page.tsx');
  const how = read('app/how-it-works/page.tsx');
  assert.match(home, new RegExp(HERO));
  assert.match(home, new RegExp(SUB.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(how, /How month-end prep works/);
  assert.match(home, /Start month-end prep/);
  assert.match(home, /Prepare the month-end pack/);
  assert.doesNotMatch(home, /help-grid help-grid-primary[\s\S]*pipeline/);
  assert.match(home, /<SecurityStrip/);
  assert.match(how, /<ReconciliationPreview/);
});

test('canonical segment pages, pricing, sitemap and solutions navigation exist', () => {
  const paths = ['e-residency', 'germany', 'uk', 'cross-border', 'partners', 'usa', 'georgia', 'solo-freelance', 'small-business', 'steuerberater'];
  assert.deepEqual(solutionDirectory.map(item => item.path), paths);
  const routes = sitemap().map(entry => entry.url);
  assert.equal(new Set(Object.values(solutions).map(x=>x.headline)).size,paths.length);
  for (const path of [...paths.map(p=>p==='partners'?'accounting-firms':p==='e-residency'?'e-residency-accounting':p), 'pricing', 'how-it-works', 'start/balance-books']) {
    assert.ok(routes.includes('https://finbuks.com/' + path) || (path === 'how-it-works' && routes.includes('https://finbuks.com/how-it-works')));
    if (paths.includes(path)) assert.match(read('app/' + path + '/page.tsx'), /SolutionLanding/);
  }
  assert.ok(routes.includes('https://finbuks.com/pricing'));
  assert.match(read('app/marketing-nav.tsx'), /SolutionsMenu/);
  assert.match(read('app/site-footer.tsx'), /solutionDirectory\.map/);
  assert.match(read('app/solutions-data.ts'), /KMD and annual report/);
  assert.match(read('app/solutions-data.ts'), /§13b/);
  assert.match(read('app/solutions-data.ts'), /GoBD/);
  assert.match(read('app/solutions-data.ts'), /CT600/);
  assert.match(read('app/solutions-data.ts'), /20% recurring share/);
});

test('pricing, sample preview and security strip match the public offer', () => {
  const pricing = read('app/pricing/page.tsx');
  for (const value of ['€39', '€349/yr', '€89', '€799/yr', '€199', '€15 per extra entity', '250 tx/mo', '1,500 tx/mo', '20% partner revenue share', 'free 1-month preview']) {
    assert.ok(pricing.includes(value), value);
  }
  const preview = read('app/reconciliation-preview.tsx');
  assert.match(preview, /Sample data/);
  assert.match(preview, /Auto-Matched|sampleStatus/);
  assert.equal(sampleStatus.matched, 'Auto-Matched');
  assert.equal(sampleStatus.review, 'Needs Review');
  assert.equal(sampleRecords.length, 2);
  const trust = read('app/security-strip.tsx');
  for (const value of ['EU-Only Hosting', 'GDPR Compliance', 'Read-Only Prep Layer (Zero Unapproved Ledger Posts)', 'Full Audit Trail Export']) {
    assert.ok(trust.includes(value), value);
  }
});

test('balance-books onboarding is three fast steps with ledger presets', () => {
  assert.deepEqual(Object.values(ONBOARDING_PRESETS).map(preset => [preset.label, preset.ledger]), [
    ['Estonia (OÜ / e-Residency)', 'SmartAccounts'],
    ['Germany (UG / GmbH / Freiberufler)', 'Lexoffice / DATEV'],
    ['United Kingdom (Ltd)', 'Xero'],
    ['EU Cross-Border', 'Existing ledger']
  ]);
  assert.equal(resolveOnboardingPreset('balance-books', 'germany'), 'germany');
  assert.equal(onboardingHref('uk'), '/start/balance-books?preset=uk');
  const onboarding = read('app/start/[service]/MonthEndOnboarding.tsx');
  assert.match(onboarding, /Select Country & Existing Ledger/);
  assert.match(onboarding, /Upload One Sample Month/);
  assert.match(onboarding, /Review Flagged Exceptions & Export/);
  assert.doesNotMatch(onboarding, /base64|service-deployments|\.pdf/);
  assert.ok(onboarding.includes('href="/prepare"'));
  assert.match(read('app/start/[service]/page.tsx'), /MonthEndOnboarding/);
});

test('canonical host middleware redirects www to apex in one hop', () => {
  const middleware = read('middleware.ts');
  assert.match(middleware, /www\.\$\{APEX_HOST\}/);
  assert.match(middleware, /308/);
  assert.match(read('app/robots.ts'), /sitemap/);
});

test('public marketing sources use the text wordmark and contain no payroll copy', () => {
  assert.match(read('app/finbuks-wordmark.tsx'), /Finbuks/);
  assert.match(read('app/marketing-nav.tsx'), /FinbuksWordmark/);
  assert.match(read('app/site-footer.tsx'), /FinbuksWordmark/);
  assert.match(read('app/globals.css'), /line-height:1\.2/);
  assert.match(read('app/globals.css'), /overflow:visible/);
  assert.match(read('app/fonts.ts'), /Source_Serif_4/);
  assert.match(read('app/fonts.ts'), /Source_Sans_3/);
  assert.match(read('app/layout.tsx'), /sourceSerif/);
  for (const file of MARKETING_FILES) {
    assert.doesNotMatch(read(file), /payroll/i, file);
  }
});

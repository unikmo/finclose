import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveOnboardingPreset, ONBOARDING_PRESETS, onboardingStorageKey, onboardingHref } from '../lib/onboarding-presets';
import { solutionDirectory, solutions } from '../app/solutions-data';
import sitemap from '../app/sitemap';

test('five public solutions use one editorial component and canonical route', () => {
  const paths = ['e-residency', 'germany', 'uk', 'cross-border', 'partners'];
  assert.deepEqual(solutionDirectory.map(s => s.path), paths);
  const routes = sitemap().map(r => r.url);
  for (const path of paths) {
    assert.ok(routes.includes('https://finbuks.com/' + path));
    assert.match(readFileSync('app/' + path + '/page.tsx', 'utf8'), /SolutionLanding/);
    const solution = solutions[path as keyof typeof solutions];
    assert.equal(solution.strengths.length, 3);
    assert.ok(solution.caveat.length > 30);
  }
  assert.equal(solutions.partners.href, '/contact?topic=partners');
  assert.match(readFileSync('app/page.tsx','utf8'), /<SolutionsMenu/);
  assert.match(readFileSync('app/site-footer.tsx','utf8'), /solutionDirectory\.map/);
});

test('segment presets select correct country and workflow without activating provider credentials', () => {
  assert.deepEqual(Object.values(ONBOARDING_PRESETS).map(p => [p.label, p.country, p.connector]), [
    ['Estonia (OÜ)', 'EE', 'smartaccounts'], ['Germany', 'DE', 'datev'],
    ['United Kingdom (Ltd)', 'GB', 'xero'], ['Cross-Border EU', '', 'manual-upload']
  ]);
  for (const key of Object.keys(ONBOARDING_PRESETS) as Array<keyof typeof ONBOARDING_PRESETS>) {
    assert.equal(resolveOnboardingPreset('balance-books', key), key);
    assert.equal(onboardingHref(key), '/start/balance-books?preset=' + key);
    assert.notEqual(onboardingStorageKey('balance-books', key), onboardingStorageKey('balance-books'));
  }
  assert.equal(resolveOnboardingPreset('balance-books', ['uk','germany']), undefined);
  assert.equal(resolveOnboardingPreset('balance-books', '__proto__'), undefined);
  assert.equal(resolveOnboardingPreset('payroll', 'uk'), undefined);
  const source = readFileSync('app/start/[service]/ServiceOnboarding.tsx','utf8');
  assert.match(source, /country_code: profile\.countryRequiredAtRegistration \|\| Boolean\(preset\?\.country\)/);
  assert.match(source, /No provider is connected automatically/);
  assert.match(source, /Preferred · click to confirm/);
  assert.match(readFileSync('app/contact/ContactForm.tsx','utf8'), /name="topic" value="Accountants and firms"/);
});

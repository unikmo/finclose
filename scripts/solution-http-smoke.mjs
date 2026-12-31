import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:3111';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', '3111', '-H', '127.0.0.1'], { stdio: 'inherit' });
const segments = [
  ['e-residency', 'Monthly Bookkeeping Prep for Estonian e-Residents on SmartAccounts', 'Estonia (OÜ)', 'SmartAccounts', 'EE', 'smartaccounts'],
  ['germany', 'Clean Month-End Prep for German UGs, GmbHs & Freiberufler', 'Germany', 'Lexoffice / DATEV', 'DE', 'datev'],
  ['uk', 'Automated Month-End Prep for UK Ltds on Xero', 'United Kingdom (Ltd)', 'Xero', 'GB', 'xero'],
  ['cross-border', 'Multi-Currency Bookkeeping Prep for Cross-Border EU Companies', 'Cross-Border EU', 'Multi-Currency', undefined, 'manual-upload'],
  ['partners', 'Eliminate the Client Shoebox Problem Across Your Entire Practice']
];

let browser;
try {
  let ready = false;
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(base)).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 400));
  }
  assert.ok(ready, 'Production build did not start');
  for (const route of ['/', '/pricing', '/how-it-works', ...segments.map(item => '/' + item[0]), '/sitemap.xml']) {
    const response = await fetch(base + route);
    assert.equal(response.status, 200, route);
    assert.match(await response.text(), route === '/sitemap.xml' ? /https:\/\/finbuks.com\/e-residency/ : /Finbuks/);
    console.log('HTTP 200 (local production build)', route);
  }
  const executablePath = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean).find(p => existsSync(p));
  assert.ok(executablePath, 'A Chrome/Chromium browser is required for end-to-end smoke verification');
  browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });

  for (const viewport of [{ width: 1366, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport });
    await page.goto(base);
    const menu = page.locator('header .solutions-menu');
    await menu.locator('summary').click();
    assert.equal(await menu.locator('a').count(), 5);
    for (const [slug, heading] of segments) {
      assert.equal(await menu.locator('a[href="/' + slug + '"]').count(), 1);
      await page.goto(base + '/' + slug);
      assert.equal(await page.locator('h1').innerText(), heading);
      assert.equal(await page.locator('.solution-column').count(), 3);
      assert.ok(await page.locator('.solution-hero .home-cta').isVisible());
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, slug + ' overflow');
      await page.goto(base);
      await page.locator('header .solutions-menu summary').click();
    }
    await page.goto(base + '/pricing');
    assert.equal(await page.locator('.pricing-card').count(), 3);
    for (const price of ['€39','€349/year','€89','€799/year','€199','+€15/entity/month']) assert.ok((await page.locator('.pricing-grid').innerText()).includes(price), price);
    assert.ok(await page.locator('.security-strip').isVisible());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'pricing overflow');
    for (const path of ['/how-it-works', '/e-residency']) {
      await page.goto(base + path);
      const preview = page.locator('#sample-preview');
      assert.equal(await preview.locator('.sample-row:not(.sample-table-head)').count(), 2);
      await preview.getByRole('button', { name: 'DATEV', exact: true }).click();
      await preview.getByRole('status').filter({ hasText: 'DATEV journal view' }).waitFor();
      await preview.getByRole('button', { name: 'Needs review', exact: true }).click();
      await preview.getByRole('status').filter({ hasText: '1 sample transaction' }).waitFor();
      assert.equal(await preview.locator('.sample-row:not(.sample-table-head)').count(), 1);
      assert.match(await preview.locator('.sample-exception').innerText(), /Needs Review \(Reverse-Charge VAT\)/);
      await preview.getByRole('button', { name: 'Auto-matched', exact: true }).click();
      await preview.locator('.sample-tag.matched').waitFor();
      assert.equal(await preview.locator('.sample-row:not(.sample-table-head)').count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, path + ' sample overflow');
    }
    await page.close();
  }
  console.log('Pricing and zero-upload reconciliation verified on desktop and mobile');

  for (const [slug, , countryLabel, ledger, countryCode, connectorId] of segments.slice(0, 4)) {
    const page = await browser.newPage();
    const connectors = [
      { id: 'smartaccounts', name: 'SmartAccounts', method: 'api-key', note: 'Not connected', state: 'CUSTOMER_API_CREDENTIALS_REQUIRED', configured: false, accountingCountries: ['EE'] },
      { id: 'datev', name: 'DATEV', method: 'partner-api', note: 'Not connected', state: 'PARTNER_APP_REQUIRED', configured: false, accountingCountries: ['DE'] },
      { id: 'xero', name: 'Xero', method: 'oauth2', note: 'Not connected', state: 'PROVIDER_CREDENTIALS_REQUIRED', configured: false, accountingCountries: ['*'] },
      { id: 'manual-upload', name: 'Secure file upload', method: 'file', note: 'Upload', state: 'AVAILABLE_NOW', configured: true, accountingCountries: ['*'] }
    ];
    let postedCountry;
    let connectorRequests = 0;
    await page.route('**/api/service-deployments/catalog', route => route.fulfill({ json: [{ key: 'balance-books', title: 'Prep', description: 'Prep', agents: [], fullCompanyInitializationRequired: false, countryRequiredAtRegistration: false, configurationFields: [], connectorAccess: 'accounting-read', billingScope: 'BALANCE_BOOKS', connectors }] }));
    await page.route('**/api/initialization/countries', route => route.fulfill({ json: [] }));
    await page.route('**/api/account/session', route => route.fulfill({ json: { authenticated: true, user: { user_id: 'qa', name: 'QA', email: 'qa@example.invalid', email_verified: true } } }));
    await page.route('**/api/service-deployments/start', route => {
      postedCountry = route.request().postDataJSON().country_code;
      return route.fulfill({ json: { deployment_id: 'qa-' + slug, service: 'balance-books', service_title: 'Prep', agents: [], billing_scope: 'BALANCE_BOOKS', country_code: countryCode, history_status: 'RECEIVED', status: 'READY' } });
    });
    await page.route('**/api/service-deployments/*/connector', route => {
      connectorRequests++;
      return route.fulfill({ json: {} });
    });
    await page.goto(base + '/' + slug);
    await page.locator('.solution-hero .home-cta').click();
    await page.locator('.service-preset-summary').waitFor();
    assert.ok((await page.locator('.service-preset-summary').innerText()).includes(countryLabel));
    assert.ok((await page.locator('.service-preset-summary').innerText()).includes(ledger));
    await page.locator('.connector-card.selected').waitFor();
    const selected = connectors.find(c => c.id === connectorId);
    assert.ok((await page.locator('.connector-card.selected').innerText()).includes(selected.name));
    assert.equal(postedCountry, countryCode);
    assert.equal(connectorRequests, 0, 'link must not connect a provider automatically');
    console.log('Preset verified using simulated service API', slug, countryLabel, ledger);
    await page.close();
  }
  const partner = await browser.newPage();
  let payload;
  await partner.route('**/api/contact', route => { payload = route.request().postDataJSON(); return route.fulfill({ json: { ok: true } }); });
  await partner.goto(base + '/partners');
  await partner.locator('.solution-hero .home-cta').click();
  await partner.waitForURL('**/contact?topic=partners');
  await partner.getByRole('heading', { name: 'Request a practice demo' }).waitFor();
  assert.equal(await partner.locator('h1').innerText(), 'Request a practice demo');
  await partner.locator('[name="name"]').fill('QA only');
  await partner.locator('[name="email"]').fill('qa@example.invalid');
  await partner.locator('[name="message"]').fill('Synthetic test; no actual enquiry or email.');
  await partner.getByRole('button', { name: 'Request practice demo' }).click();
  await partner.getByRole('status').waitFor();
  assert.equal(payload.topic, 'Accountants and firms');
  console.log('Partner enquiry flow verified with simulated contact API (no email sent)');
  await partner.close();
} finally {
  if (browser) await browser.close();
  server.kill();
}

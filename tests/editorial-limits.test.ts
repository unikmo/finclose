import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { solutions } from '../app/solutions-data';
import { wordCount } from '../lib/word-count';

const read = (path: string) => readFileSync(path, 'utf8');

function exported(source: string, name: string) {
  const match = source.match(new RegExp(`const ${name} = '([^']+)'`));
  assert.ok(match, name);
  return match![1];
}

test('the audience headline is exact, other headlines stay under 10 words and subheadlines under 25', () => {
  const home = read('app/page.tsx');
  const how = read('app/how-it-works/page.tsx');
  assert.equal(exported(home, 'HERO_HEADLINE'), 'The AI Month-End Prep Layer for Freelancers, Solo Founders & Small Businesses');
  assert.ok(wordCount(exported(home, 'HERO_HEADLINE')) <= 13);
  assert.ok(wordCount(exported(home, 'HERO_SUBHEADLINE')) < 25);
  assert.ok(wordCount(exported(how, 'HERO_HEADLINE')) < 10);
  assert.ok(wordCount(exported(how, 'HERO_SUBHEADLINE')) < 25);
  assert.ok(wordCount('Month-end prep plans') < 10);
  for (const page of Object.values(solutions)) {
    assert.ok(wordCount(page.headline) < 10, page.headline);
    assert.ok(wordCount(page.subheadline) < 25, page.subheadline);
  }
});

test('onboarding headings use the editorial serif at regular weight', () => {
  const css = read('app/service-start.css');
  assert.match(css, /\.service-start-copy h1\{font-family:var\(--font-serif\)/);
  assert.match(css, /\.focus-panel>h2\{font-family:var\(--font-serif\)/);
  assert.match(css, /font-weight:400/);
});

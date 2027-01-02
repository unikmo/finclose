// Build a static, read-only preview directly from the reviewed profiles.
import {markets} from '../lib/eu-market-review.ts';
import {writeFileSync} from 'node:fs';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const cards=Object.values(markets).sort((a,b)=>a.name.localeCompare(b.name)).map(p=>
 '<article><h2>'+esc(p.name)+'</h2><strong>'+p.rate+'% · '+p.currency+'</strong><small>'+(p.verifiedOn?'Last verified '+p.verifiedOn:'Historical through '+p.historicalThrough)+'</small>'+(p.verifiedOn?'':'<b>2027 requires manual review</b>')+'<p>'+esc(p.note)+'</p>'+
 p.sources.map((s,i)=>'<a rel="noreferrer" href="'+esc(s)+'">Source '+(i+1)+' ↗</a>').join(' · ')+'</article>').join('');
writeFileSync('coverage.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Market coverage and VAT review dates | Finbuks</title>
<style>body{margin:auto;padding:4vw;max-width:1080px;background:#fbfaf6;color:#143f36;font:17px/1.55 system-ui}a{color:#006450}h1,h2{font:normal clamp(2rem,5vw,4rem)/1.1 Georgia}h2{font-size:1.5rem;margin:0 0 12px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:16px;margin:36px auto}article{padding:22px;border:1px solid #ccdcd4;background:white;border-radius:14px}small{display:block;color:#526a64}p{max-width:75ch}</style>
<header><a href="/">Finbuks</a> / Market coverage</header><main><h1>What goes to your reviewer?</h1>
<p>In our test workflow, a bank line becomes a proposed journal entry. Missing receipts, payroll payouts, foreign currency and possible reverse charges go to a reviewer. The export is a generic CSV. No ledger posting or filing is enabled.</p>
<p><b>Public preview.</b> Accounts and uploads are closed. <a href="/how-it-works#sample-preview">Explore the sample</a></p>
<h2>Standard VAT references</h2><p>Reviewed 2 January 2027. Verification dates record our last check. For later transactions, a reviewer must confirm the law. References stop after 30 days without a refresh. Future transactions are excluded. A percentage alone cannot establish registration, place of supply, exemption or the correct rate for an invoice.</p>
<section>${cards}</section><h2>Other review workflows</h2><p>Germany, Estonia, the UK and Georgia have separate partial domestic checks. US comparisons cover only limited retail scenarios in Massachusetts, Michigan and Texas. Local rates and nexus require evidence.</p><a href="/">Return to Finbuks</a></main></html>`);

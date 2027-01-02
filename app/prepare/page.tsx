'use client';

import {states} from '../../lib/state-references';
import {markets,marketFor} from '../../lib/eu-market-review';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {validateStatement} from '../../lib/strict-statement';

type Exception = {
  code: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
  suggested_action: string;
  evidence: { date: string; amount_cents: number; currency: string; counterparty: string; description: string } | null;
};
type PrepareResponse = {
  error?: string;
  record?:{pack_id:string};
  markdown: string;
  entries_csv: string;
  balance:{balanced:boolean;taxReviewed:boolean;holds:string[];tax_review:string[];proposed_csv:string;links:{id:string;row:number;currency:string;minor:number;date:string;account:string;statement:string}[]};
  journal_review_csv?: string;
  pack: {
    status: string;
    summary: {
      base_currency:string;
      transaction_count: number;
      inflow_cents: number;
      outflow_cents: number;
      proposed_count: number;
      needs_review_count: number;
      readiness_percent: number;
      readiness_definition: string;
      accountant_ready: boolean;
    };
    category_totals: { currency:string; category_code: string; category_name: string; count: number; total_cents: number }[];
    exceptions: Exception[];
    owner_questions: { transaction_id: string; question: string }[];
    limitations: string[];
  };
  intake: { imported: number; rejected_count: number; rejected_sample: { row: number; reason: string }[]; warnings: string[] };
};

function money(cents: number, currency = '') {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${whole}.${String(abs % 100).padStart(2, '0')}${currency ? ' ' + currency : ''}`;
}

function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function PreparePage() {
  const [companyName, setCompanyName] = useState('');
  const [companyId, setCompanyId] = useState('');
  useEffect(()=>{void fetch('/api/account/session',{cache:'no-store'}).then(r=>r.json()).then(v=>{if(v.authenticated&&v.company_id)setCompanyId(old=>old||v.company_id)}).catch(()=>{})},[]);
  const [evidence,setEvidence]=useState('');
  const [state,setState]=useState('');
  const [baseline,setBaseline]=useState(''),[changes,setChanges]=useState(''),[amendment,setAmendment]=useState('');
  const [taxRef,setTaxRef]=useState('');
  const [local,setLocal]=useState<Record<string,string>>({});
  const [jurisdiction, setJurisdiction] = useState('EE');
  const [vatRegistered, setVatRegistered] = useState(false);
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [dateOrder, setDateOrder] = useState('DMY');
  const [csvText, setCsvText] = useState('');
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<PrepareResponse | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setFileName(''); setCsvText(''); setResult(null); setError('');
    try {
      if(!/\.csv$/i.test(file.name)||file.size>2_000_000||!['','text/plain','text/csv','application/vnd.ms-excel'].includes(file.type))
        throw new Error('Choose a plain UTF-8 CSV up to 2 MB.');
      const csv=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      validateStatement(csv);
      setFileName(file.name); setCsvText(csv);
    } catch(error) {setError((error as Error).message);}
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const save=(event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')==='save';
      const response = await fetch(save?'/api/review-packs':'/api/review-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: companyName,
          company_id: companyId || undefined,
          jurisdiction,
          vat_registered: vatRegistered,
          period_start: periodStart,
          period_end: periodEnd,
          date_order: dateOrder,
          baseline_ref:baseline,account_changes:changes,amendment_ref:amendment,
          evidence_csv:evidence,state,tax_decision:taxRef,local_evidence:jurisdiction==='US'?{...local,state}:null,
          csv_text: csvText
        })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || `request failed (${response.status})`);
      setResult(body as PrepareResponse);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const summary = result?.pack.summary;
  const currency = result?.pack.summary.base_currency || '';

  return (
    <main className="pr-shell">
      <header className="pr-nav">
        <Link href="/" className="pr-brand" aria-label="Finbuks home">
          <span className="pr-logo">F</span>
          <span>Finbuks <em>Prepare for review</em></span>
        </Link>
      </header>

      <section className="pr-body">
        <h1>Prepare your books for the accountant</h1>
        <p>Use plain UTF-8 CSV. Reconcile each account separately and supply evidence for exchange rates and payout differences. Use Saved packs to download and confirm your copy. Detailed work covers the current and previous UTC months. Older imports require prompt export. Keep your own archive and keep the original statements for your accountant.</p>
        <p className="pr-lead">
          Preview a CSV without saving. Choose Save for review to store a version for a separate approver. Nothing is posted.
        </p>

        <form className="pr-form" onSubmit={submit}>
          <label>Company name
            <input value={companyName} onChange={e => setCompanyName(e.target.value)} required maxLength={200} />
          </label>
          <label>Company ID <span className="pr-hint">(required for real data)</span>
            <input value={companyId} onChange={e => setCompanyId(e.target.value)} />
          </label>
          <label>Country rules
            <select value={jurisdiction} onChange={e => {setResult(null);setJurisdiction(e.target.value)}}>
              <option value="GB">United Kingdom · GBP</option>
              <option value="US">United States · USD</option>
              <option value="CH">Switzerland · CHF</option>
              <option value="DE">Germany · EUR</option>
              <option value="GE">Georgia · GEL</option>
              <option value="EE">Estonia (draft rules)</option>
              {Object.entries(markets).map(([code,m])=><option key={code} value={code}>{m.name} ({m.currency}, review only)</option>)}
              <option value="GENERIC">Other (no VAT rates)</option>
            </select>
          </label>
          <label>Date format in the file
            <select value={dateOrder} onChange={e => setDateOrder(e.target.value)}>
              <option value="DMY">Day first (31.03.2026)</option>
              <option value="MDY">Month first (03/31/2026)</option>
              <option value="auto">Detect</option>
            </select>
          </label>
          <label>Period start
            <input type="date" value={periodStart} onChange={e => setPeriodStart(e.target.value)} required />
          </label>
          <label>Period end
            <input type="date" value={periodEnd} onChange={e => setPeriodEnd(e.target.value)} required />
          </label>
          <label className="pr-check">
            <input type="checkbox" checked={vatRegistered} onChange={e => setVatRegistered(e.target.checked)} />
            The company is VAT-registered
          </label>
          <label className="pr-wide">Bank statement (CSV)
            <input type="file" accept=".csv,text/csv,text/plain" onChange={e => onFile(e.target.files?.[0])} />
            {fileName && <span className="pr-hint">{fileName}</span>}
          </label>
          {jurisdiction==='US'&&<><label>State or district<select value={state} onChange={e=>{setState(e.target.value);setLocal({});setResult(null)}}><option value="">Select state</option>{Object.entries(states).map(([id,s])=><option key={id} value={id}>{s.name}</option>)}</select></label>
          {['locality','source','from','to','nexus','taxability','marketplace','exemption','remittance'].map(k=><label key={k}>Local evidence · {k}<input value={local[k]||''} onChange={e=>setLocal({...local,[k]:e.target.value})}/></label>)}</>}
          <label>Opening evidence for a first or missing month<input value={baseline} onChange={e=>setBaseline(e.target.value)} placeholder="Bank reference, e.g. opening-2026-01"/></label>
          <label>Account changes and evidence<input value={changes} onChange={e=>setChanges(e.target.value)} placeholder="open EUR/wise bank-123; close EUR/old bank-456"/></label>
          <label>Amendment reference if reopening<input value={amendment} onChange={e=>setAmendment(e.target.value)}/></label>
          <label>Tax review reference<input value={taxRef} onChange={e=>setTaxRef(e.target.value)}/></label>
          <label>Statement and allocation CSV (optional for draft)
          <textarea rows={6} value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="type,link,currency,minor,closing,count,reference,date,numerator,denominator"/></label>
          <details><summary>Match rows and payouts</summary><p>Prepare once for IDs. For multiple accounts include account_id and statement_id in the bank CSV and append both columns to evidence. Leave these two fields blank on currency-level FX rows. Use one statement row per account and currency with opening, closing, count, source and closing date. Use the ID for each sale, refund, chargeback, fee, transfer, tax, expense, rounding or payroll allocation. For an empty month provide the statement header, equal balances and count 0. Use signed minor units and unique evidence references. For FX use the base code as link, amount 0 and a dated numerator and denominator. Pair transfers with a common reference prefix before a colon.</p></details>
          <button className="pr-button" type="submit" disabled={busy || !csvText}>{busy ? 'Preparing…' : 'Prepare review pack'}</button>
          <button type="submit" value="save" className="pr-button pr-secondary" disabled={busy||!companyId||!csvText||!evidence}>Save for review</button>
        </form>
        {result?.record&&<p>Saved version {result.record.pack_id}. <Link href="/packs">Open saved packs</Link> with the same company ID.</p>}
        {result?.balance&&<section><h2>{result.balance.balanced?'Statement controls passed':'Statement needs review'}</h2>
        <p>{result.balance.tax_review.join(' · ')}</p>
        <p>{result.balance.holds.slice(0,12).join(' · ')}</p>
        <details><summary>Statement IDs</summary><pre style={{overflow:'auto'}}>{result.balance.links.map(t=>[t.row,t.id,t.date,t.currency,t.minor,t.account,t.statement].join(',')).join('\n')}</pre></details>
        {result.balance.proposed_csv&&<button className="pr-button" onClick={()=>download('proposed-journal.csv',result.balance.proposed_csv,'text/csv')}>Download proposed journal</button>}</section>}

        {error && <p className="pr-error" role="alert">{error}</p>}

        {result && summary && (
          <section className="pr-result" aria-live="polite">
            <div className="pr-summary">
              <div className={`pr-tile ${summary.accountant_ready ? 'pr-ok' : 'pr-warn'}`}>
                <strong>{summary.readiness_percent}%</strong>
                <span>{summary.accountant_ready ? 'Ready for accountant review' : 'Not ready yet'}</span>
              </div>
              <div className="pr-tile"><strong>{summary.transaction_count}</strong><span>Transactions</span></div>
              <div className="pr-tile"><strong>{summary.proposed_count}</strong><span>Proposed</span></div>
              <div className="pr-tile"><strong>{summary.needs_review_count}</strong><span>Need review</span></div>
              <div className="pr-tile"><strong>{result.pack.owner_questions.length}</strong><span>Owner questions</span></div>
            </div>
            <p className="pr-note">
              Money in {money(summary.inflow_cents, currency)}. Money out {money(summary.outflow_cents, currency)}. Status: {result.pack.status}. {summary.readiness_definition}
            </p>

            {(result.intake.warnings.length > 0 || result.intake.rejected_count > 0) && (
              <div className="pr-callout">
                {result.intake.warnings.map(w => <p key={w}>{w}</p>)}
                {result.intake.rejected_count > 0 && (
                  <p>{result.intake.rejected_count} row(s) could not be read, for example line {result.intake.rejected_sample[0]?.row}: {result.intake.rejected_sample[0]?.reason}.</p>
                )}
              </div>
            )}

            <div className="pr-actions">
              <button className="pr-button" onClick={() => download('review-pack.md', result.markdown, 'text/markdown')}>Download pack (Markdown)</button>
              <button className="pr-button pr-secondary" onClick={() => download('proposed-entries.csv', result.entries_csv, 'text/csv')}>Download entries (CSV)</button>
              {result.journal_review_csv && <button className="pr-button pr-secondary" onClick={() => download('journal-review.csv',result.journal_review_csv!, 'text/csv')}>Generic journal review (CSV)</button>}
            </div>

            <h2>Questions for the owner</h2>
            {result.pack.owner_questions.length === 0 ? <p className="pr-note">None.</p> : (
              <ul className="pr-list">{result.pack.owner_questions.map(q => <li key={q.transaction_id + q.question}>{q.question}</li>)}</ul>
            )}

            <h2>Exceptions</h2>
            {result.pack.exceptions.length === 0 ? <p className="pr-note">None.</p> : (
              <table className="pr-table">
                <thead><tr><th>Severity</th><th>Issue</th><th>Date</th><th>Amount</th><th>Detail and action</th></tr></thead>
                <tbody>
                  {result.pack.exceptions.map((e, i) => (
                    <tr key={i}>
                      <td><span className={`pr-pill pr-${e.severity.toLowerCase()}`}>{e.severity}</span></td>
                      <td>{e.code.replace(/_/g, ' ').toLowerCase()}</td>
                      <td>{e.evidence?.date}</td>
                      <td>{e.evidence ? money(e.evidence.amount_cents, e.evidence.currency) : ''}</td>
                      <td>{e.message} <em>{e.suggested_action}</em></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <h2>Totals by category</h2>
            <table className="pr-table">
              <thead><tr><th>Category</th><th>Count</th><th>Total</th></tr></thead>
              <tbody>
                {result.pack.category_totals.map(row => (
                  <tr key={row.currency+row.category_code}><td>{row.category_name}</td><td>{row.count}</td><td>{money(row.total_cents, row.currency)}</td></tr>
                ))}
              </tbody>
            </table>

            <h2>Limitations</h2>
            <ul className="pr-list">{result.pack.limitations.map(l => <li key={l}>{l}</li>)}</ul>
          </section>
        )}
      </section>
    </main>
  );
}

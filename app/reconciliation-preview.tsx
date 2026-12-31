'use client';
import { useState } from 'react';
import { filterSamples, sampleStatus, euro } from '../lib/sample-reconciliation';

export default function ReconciliationPreview() {
  const [filter, setFilter] = useState<'all' | 'matched' | 'review'>('all');
  const [ledger, setLedger] = useState<'smartaccounts' | 'datev'>('smartaccounts');
  const records = filterSamples(filter);
  return (
    <section className="sample-preview" id="sample-preview" aria-labelledby="sample-heading">
      <div className="sample-header">
        <p className="prep-eyebrow">Interactive sample · no upload required</p>
        <h2 id="sample-heading">From raw transactions to a focused review.</h2>
        <p>Explore two fictional month-end entries. Switch ledger views or show only exceptions to see what the accountant would review.</p>
      </div>
      <div className="sample-controls">
        <fieldset>
          <legend>Journal view</legend>
          <div className="sample-buttons">
            <button type="button" aria-pressed={ledger === 'smartaccounts'} onClick={() => setLedger('smartaccounts')}>SmartAccounts</button>
            <button type="button" aria-pressed={ledger === 'datev'} onClick={() => setLedger('datev')}>DATEV</button>
          </div>
        </fieldset>
        <fieldset>
          <legend>Show</legend>
          <div className="sample-buttons">
            <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
            <button type="button" aria-pressed={filter === 'matched'} onClick={() => setFilter('matched')}>Auto-matched</button>
            <button type="button" aria-pressed={filter === 'review'} onClick={() => setFilter('review')}>Needs review</button>
          </div>
        </fieldset>
      </div>
      <p className="sample-count" role="status">{records.length} sample {records.length === 1 ? 'transaction' : 'transactions'} · {ledger === 'smartaccounts' ? 'SmartAccounts' : 'DATEV'} journal view</p>
      <div className="sample-table" role="table" aria-label="Illustrative reconciliation output">
        <div className="sample-row sample-table-head" role="row">
          <div role="columnheader">Raw bank / gateway data</div>
          <div role="columnheader">Proposed journal lines for review</div>
          <div role="columnheader">Exception status</div>
        </div>
        {records.map(record => (
          <div className="sample-row" role="row" key={record.id}>
            <div className="sample-source" role="cell">
              <strong>{record.source}</strong>
              <ul>{record.raw.map(raw => <li key={raw}>{raw}</li>)}</ul>
            </div>
            <div className="sample-journal" role="cell">
              <table aria-label={record.source + ' journal'}>
                <thead><tr><th scope="col">Account</th><th scope="col">Debit</th><th scope="col">Credit</th></tr></thead>
                <tbody>{record.lines.map(line => (
                  <tr key={line.account}>
                    <th scope="row">{ledger === 'smartaccounts' ? line.account : line.datev}</th>
                    <td>{line.debit ? euro(line.debit) : '—'}</td>
                    <td>{line.credit ? euro(line.credit) : '—'}</td>
                  </tr>
                ))}</tbody>
                <tfoot><tr><th scope="row">Total</th><td>{euro(record.lines.reduce((a, line) => a + line.debit, 0))}</td><td>{euro(record.lines.reduce((a, line) => a + line.credit, 0))}</td></tr></tfoot>
              </table>
            </div>
            <div className="sample-exception" role="cell">
              <span className={'sample-tag ' + record.status}>{sampleStatus[record.status]}</span>
              <p>{record.note}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="sample-disclaimer">Illustrative output only; no customer records, uploads, AI calls or external connections. Account mapping and native import formats must be validated in the real ledger. VAT is not calculated or filed by this preview.</p>
    </section>
  );
}

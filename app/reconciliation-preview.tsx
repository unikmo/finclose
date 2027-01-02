'use client';
import { useState } from 'react';
import { euro, sampleRecords, sampleStatus } from '../lib/sample-reconciliation';

export default function ReconciliationPreview() {
  const [exceptions, setExceptions] = useState(false);
  return (
    <section className="sample-preview" id="sample-preview" aria-labelledby="sample-heading">
      <div className="sample-header">
        <p className="prep-eyebrow">Sample data · no upload required</p>
        <h2 id="sample-heading">Sample payout lines and journals</h2>
        <p>Fictional rows only. Auto-Matched or Needs Review.</p>
      </div>
      <button type="button" className="home-cta" aria-pressed={exceptions} onClick={()=>setExceptions(!exceptions)}>
        {exceptions ? 'Show all transactions' : 'Show only items needing review'}
      </button>
      <div className="sample-table"  role="table" aria-label="Sample reconciliation preview">
        <div className="sample-row sample-table-head" role="row">
          <div role="columnheader">Raw Stripe / Wise sample lines</div>
          <div role="columnheader">Illustrative journal entries</div>
          <div role="columnheader">Status</div>
        </div>
        {sampleRecords.filter(record => !exceptions || record.status === "review").map(record => (
          <div className="sample-row" role="row" key={record.id}>
            <div className="sample-source" role="cell">
              <strong>{record.source}</strong>
              <ul>{record.raw.map(raw => <li key={raw}>{raw}</li>)}</ul>
            </div>
            <div className="sample-journal" role="cell">
              <table aria-label={record.source + ' sample journal'}>
                <thead>
                  <tr>
                    <th scope="col">SmartAccounts</th>
                    <th scope="col">DATEV</th>
                    <th scope="col">Debit</th>
                    <th scope="col">Credit</th>
                  </tr>
                </thead>
                <tbody>
                  {record.lines.map(line => (
                    <tr key={line.account}>
                      <th scope="row">{line.account}</th>
                      <td>{line.datev}</td>
                      <td>{line.debit ? euro(line.debit) : '—'}</td>
                      <td>{line.credit ? euro(line.credit) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="sample-exception" role="cell">
              <span className={'sample-tag ' + record.status}>{sampleStatus[record.status]}</span>
              <p>{record.note}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="sample-disclaimer">Sample data only. No customer records, uploads or ledger posts are involved. Account mapping must still be confirmed in the live ledger.</p>
    </section>
  );
}

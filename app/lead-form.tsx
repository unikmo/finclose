'use client';

import { FormEvent, useState } from 'react';

export default function LeadForm({ source }: { source: 'pricing' | 'partners' }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setStatus('sending');
    setError('');
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form).entries()), source })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'Please try again.');
      form.reset();
      setStatus('sent');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return <p className="pr-note" role="status">Request received. Check your email for confirmation.</p>;
  }

  return (
    <form className="lead-form" onSubmit={submit}>
      <h2>{source === 'partners' ? 'Request a practice demo' : 'Request free 1-month preview'}</h2>
      <label>Name<input name="name" required maxLength={100} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label>{source === 'partners' ? 'Client count, ledger and biggest bottleneck (optional)' : 'Note'}<input name="note" maxLength={500} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="contact-hp" />
      {status === 'error' && <p role="alert" className="contact-error">{error}</p>}
      <button type="submit" className="pr-button" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : source === 'partners' ? 'Request demo' : 'Request preview'}
      </button>
    </form>
  );
}

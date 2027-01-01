'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import MarketingNav from '../marketing-nav';

export default function VerifyEmailPage() {
  const [status, setStatus] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const email = params.get('email') || '';
    if (!token) return;
    fetch(`/api/account/verify?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`)
      .then(async response => {
        const body = await response.json().catch(() => ({}));
        setStatus(response.ok ? 'Email verified. You can sign in.' : String(body.detail || 'Verification failed.'));
      })
      .catch(() => setStatus('Verification failed.'));
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/account/verify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: form.get('email'), code: form.get('code') })
    });
    const body = await response.json().catch(() => ({}));
    setStatus(response.ok ? 'Email verified. You can sign in.' : String(body.detail || 'Verification failed.'));
  }
  return (
    <main className="home-shell month-end-home">
      <MarketingNav />
      <section className="pr-body">
        <h1>Verify your email</h1>
        <p className="pr-note">Enter the 6-digit code from your inbox, or open the one-click link.</p>
        <form className="lead-form" onSubmit={submit}>
          <label>Email<input name="email" type="email" required /></label>
          <label>Code<input name="code" inputMode="numeric" pattern="[0-9]{6}" required maxLength={6} /></label>
          <button className="pr-button" type="submit">Verify</button>
        </form>
        {status && <p className="pr-note">{status}</p>}
        <p className="pr-note"><Link href="/start/balance-books">Back to month-end prep</Link></p>
      </section>
    </main>
  );
}

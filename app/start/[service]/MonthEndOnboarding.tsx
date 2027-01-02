'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ONBOARDING_PRESETS, onboardingHref, onboardingStorageKey, type OnboardingPresetKey } from '../../../lib/onboarding-presets';

type User = { user_id: string; name: string; email: string; email_verified?: boolean; auth_mode?: string };
type RuntimeProfile = { real_data_allowed_by_config?: boolean; blockers?: string[]; mode?: string };
type UploadResult = { filename: string; status: string; sha256: string };

const STEPS = [
  'Select Country & Existing Ledger',
  'Upload One Sample Month',
  'Review Flagged Exceptions & Export'
] as const;

const PRESET_KEYS = Object.keys(ONBOARDING_PRESETS) as OnboardingPresetKey[];

export default function MonthEndOnboarding({ presetKey }: { presetKey?: OnboardingPresetKey }) {
  const [preset, setPreset] = useState<OnboardingPresetKey | undefined>(presetKey);
  const [user, setUser] = useState<User | null>(null);
  const [runtime, setRuntime] = useState<RuntimeProfile | null>(null);
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('Choose a country and ledger preset to begin.');
  const [busy, setBusy] = useState(false);

  const selected = preset ? ONBOARDING_PRESETS[preset] : undefined;
  const accountComplete = Boolean(user && user.email_verified === true);
  const [verifyCode, setVerifyCode] = useState('');
  const [pendingVerify, setPendingVerify] = useState(false);
  const uploadComplete = accountComplete;
  const currentStep = !preset ? 0 : !uploadComplete ? 1 : 2;
  const runtimeBlocked = runtime?.real_data_allowed_by_config !== true;

  const storageKey = useMemo(() => onboardingStorageKey('balance-books', preset) + ':' + (user?.user_id || 'guest'), [preset,user?.user_id]);

  useEffect(() => {
    Promise.all([
      fetch('/api/account/session').then(r => r.json()).catch(() => ({ authenticated: false })),
      fetch('/api/runtime').then(r => r.json()).catch(() => null)
    ]).then(([session, profile]) => {
      setUser(session?.authenticated ? session.user : null);
      setRuntime(profile);
    });
  }, []);

  async function api(path: string, init: RequestInit = {}) {
    const response = await fetch('/api' + path, init);
    const text = await response.text();
    let data: any;
    try { data = JSON.parse(text); } catch { data = { detail: text }; }
    if (!response.ok) throw new Error(data.detail || `HTTP ${response.status}`);
    return data;
  }

  function choosePreset(key: OnboardingPresetKey) {
    setPreset(key);
    setNote(`${ONBOARDING_PRESETS[key].label} · ${ONBOARDING_PRESETS[key].ledger}`);
    window.history.replaceState(null, '', onboardingHref(key));
  }

  async function submitAccount() {
    setBusy(true);
    try {
      const result = await api(`/account/${authMode}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(authMode === 'register' ? { name, email, password } : { email, password })
      });
      setUser(result.user || null);
      setPassword('');
      if (result.verification_required) {
        setPendingVerify(true);
        setNote('Check your email for a verification link or 6-digit code.');
      } else {
        setPendingVerify(false);
        setNote('Signed in. Upload one sample month next.');
      }
    } catch (error: any) {
      setNote(`Error: ${error.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="service-start-shell">
      <header className="service-start-nav">
        <Link href="/" className="home-brand" aria-label="Finbuks home">
          <span className="home-logo">F</span>
          <span className="home-brand-copy"><strong>Finbuks</strong><small>Month-end preparation</small></span>
        </Link>
        <div className="service-nav-actions">
          {accountComplete && user && <><span className="signed-in-as">{user.email}</span>
            <button className="nav-signout" disabled={busy} onClick={async()=>{
              setBusy(true);
              try{
                await api('/account/logout',{method:'POST'});
                sessionStorage.removeItem(storageKey);
                window.location.replace('/start/balance-books');
              }catch{setNote('Sign-out failed. Try again.');setBusy(false)}
            }}>Sign out</button></>}
          <Link href="/" className="service-back">← Back to Finbuks</Link>
        </div>
      </header>

      <section className="service-start-hero compact">
        <div className="service-start-copy">
          <span className="service-route-label">Three fast steps</span>
          <h1>Prepare one sample month</h1>
          <p>Keep the existing ledger. Upload one sample month, then review only the flagged exceptions.</p>
        </div>
        <div className="phase-strip" aria-label="Month-end prep steps">
          {STEPS.map((step, index) => (
            <span className={index < currentStep ? 'complete' : index === currentStep ? 'current' : ''} key={step}>
              {index + 1} · {step}
            </span>
          ))}
        </div>
      </section>

      {runtimeBlocked && (
        <div className="service-status-note">
          Production release gates are currently blocked. Marketing pages stay available; account creation and uploads remain closed until the gates pass.
        </div>
      )}

      <section className="focus-panel">
        <div className="focus-kicker">STEP 1 — 10 SECONDS</div>
        <h2>Select Country & Existing Ledger</h2>
        <p className="focus-lead">One-click presets. Finbuks prepares the close beside the ledger you already use.</p>
        <div className="preset-grid">
          {PRESET_KEYS.map(key => {
            const item = ONBOARDING_PRESETS[key];
            return (
              <button
                key={key}
                type="button"
                className={`preset-card ${preset === key ? 'selected' : ''}`}
                onClick={() => choosePreset(key)}
              >
                <strong>{item.label}</strong>
                <span>{item.ledger}</span>
              </button>
            );
          })}
        </div>
      </section>

      {preset && (
        <section className="focus-panel">
          <div className="completed-line"><span>✓</span> {selected?.label} · {selected?.ledger}</div>
          <div className="focus-kicker">STEP 2</div>
          <h2>Upload One Sample Month</h2>
          <p className="focus-lead">The controlled release accepts UTF-8 CSV statements only. Include dates, currency, account and statement identifiers, balances and transaction counts for reconciliation. PDFs, images, attachments and spreadsheets are disabled.</p>

          {!accountComplete && !runtimeBlocked && (
            <div className="setup-block account-form">
              <h3>{authMode === 'register' ? 'Create your account' : 'Sign in'}</h3>
              <div className="auth-switch" role="tablist" aria-label="Account access">
                <button className={authMode === 'register' ? 'active' : ''} onClick={() => setAuthMode('register')}>Create account</button>
                <button className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>Sign in</button>
              </div>
              {authMode === 'register' && <label><span>Your name</span><input value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>}
              <label><span>Email</span><input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
              <label><span>Password</span><input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} /></label>
              <button className="service-primary" onClick={submitAccount} disabled={busy || !email || !password || (authMode === 'register' && !name)}>
                {authMode === 'register' ? 'Create account & continue' : 'Sign in & continue'}
              </button>
              {authMode==='login' && <button className="service-secondary" type="button" disabled={busy||!email} onClick={async()=>{
                setBusy(true);
                try{
                  await api('/account/password-reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
                  setNote('If the account is active, check your inbox for a reset link.');
                }catch{setNote('Reset email is unavailable. Try again later.')}
                finally{setBusy(false)}
              }}>Forgot password?</button>}
              {pendingVerify && (
                <label>
                  <span>6-digit code</span>
                  <input value={verifyCode} onChange={e => setVerifyCode(e.target.value)} inputMode="numeric" maxLength={6} />
                  <button className="service-primary" type="button" onClick={async () => {
                    setBusy(true);
                    try {
                      const result = await api('/account/verify', {
                        method: 'POST',
                        headers: { 'content-type': 'application/json' },
                        body: JSON.stringify({ email, code: verifyCode })
                      });
                      setUser(result.user || null);setAuthMode('login');
                      setPendingVerify(false);
                      setNote('Email verified. Sign in to continue.');
                    } catch (error: any) {
                      setNote(`Error: ${error.message}`);
                    } finally {
                      setBusy(false);
                    }
                  }} disabled={busy || verifyCode.length !== 6}>Verify email</button>
                </label>
              )}
            </div>
          )}

          {accountComplete && !runtimeBlocked && <div className="inline-actions"><Link className="service-primary" href="/prepare">Prepare a CSV statement</Link><Link href="/packs">Review Flagged Exceptions & Export</Link></div>}
        </section>
      )}
      <div className="service-status-note">{note}</div>
    </main>
  );
}

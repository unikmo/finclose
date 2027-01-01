import Link from 'next/link';
import type { Metadata } from 'next';
import MarketingNav from './marketing-nav';
import SecurityStrip from './security-strip';

const HERO_HEADLINE = 'The AI Month-End Prep Layer for EU Accounting';
const HERO_SUBHEADLINE = 'Turn messy bank feeds, Wise/Revolut/Stripe payouts, and scattered PDFs into VAT-reconciled, audit-ready exports for SmartAccounts, DATEV, Lexoffice, and Xero—without replacing your existing ledger. Finbuks prepares the close; you or your accountant review only the exceptions and sign off.';

export const metadata: Metadata = {
  title: 'Finbuks — AI Month-End Prep Layer for EU Accounting',
  description: HERO_SUBHEADLINE,
  alternates: { canonical: '/' },
  openGraph: {
    title: HERO_HEADLINE,
    description: HERO_SUBHEADLINE,
    url: '/'
  }
};

const products = [
  {
    number: '01',
    title: 'Prepare the month-end pack',
    description: 'VAT-reconciled exports for the ledger you already use. You or your accountant review only the exceptions and sign off.',
    href: '/start/balance-books',
    tag: 'Month-end prep',
    steps: ['Select country and ledger', 'Upload one sample month', 'Review exceptions and export']
  }
];

const pipeline = [
  { label: 'Collect', detail: 'Bank feeds, payouts and PDFs' },
  { label: 'Match', detail: 'VAT-aware reconciliation' },
  { label: 'Flag', detail: 'Exceptions only' },
  { label: 'Export', detail: 'Audit-ready review pack' }
];

function BookCloseIcon() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true">
      <rect x="6" y="4" width="20" height="24" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M11 11h10M11 15.5h10M11 20h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20.5 21.5l2 2 4-4.5" stroke="var(--fc-brass)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const pipelineIcons = [
  <svg key="collect" viewBox="0 0 32 32" width="22" height="22" fill="none" aria-hidden="true"><path d="M8 12l8-6 8 6v13a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 018 25V12z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M13 26.5V18h6v8.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>,
  <svg key="match" viewBox="0 0 32 32" width="22" height="22" fill="none" aria-hidden="true"><path d="M8 11h11M8 11l3.5-3.5M8 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M24 21H13M24 21l-3.5-3.5M24 21l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  <svg key="flag" viewBox="0 0 32 32" width="22" height="22" fill="none" aria-hidden="true"><path d="M10 5v22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M10 6.5h11.5L18 11l3.5 4.5H10" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>,
  <svg key="signoff" viewBox="0 0 32 32" width="22" height="22" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="1.6" /><path d="M11.5 16.3l3 3 6-6.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
];

export default function Home() {
  return (
    <main className="home-shell month-end-home">
      <MarketingNav />

      <section className="help-hero">
        <div className="help-intro">
          <h1>{HERO_HEADLINE}</h1>
          <p>{HERO_SUBHEADLINE}</p>
          <Link href="/start/balance-books" className="home-cta">
            Start month-end prep →
          </Link>
          <div className="help-trust-row" aria-label="Finbuks capabilities">
            <span>Existing ledger stays in place</span>
            <span>Human review of exceptions</span>
            <span>Audit-ready export</span>
          </div>
        </div>

        <div className="help-grid help-grid-primary" aria-label="Finbuks products">
          {products.map((product) => (
            <Link key={product.number} href={product.href} className="help-card help-card-primary">
              <div className="help-card-top">
                <span className="help-card-icon" aria-hidden="true">
                  <BookCloseIcon />
                </span>
                <span className="help-number">{product.number}</span>
                <span className="help-tag">{product.tag}</span>
              </div>
              <div className="help-card-copy">
                <h2>{product.title}</h2>
                <p>{product.description}</p>
                <ul className="help-card-steps" aria-label={`How ${product.title} works`}>
                  {product.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>
              <span className="help-arrow" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>

        <div className="pipeline" aria-label="How Finbuks works">
          {pipeline.map((step, i) => (
            <div className="pipeline-step" key={step.label}>
              <span className="pipeline-node">{pipelineIcons[i]}</span>
              <span className="pipeline-copy">
                <strong>{step.label}</strong>
                <small>{step.detail}</small>
              </span>
              {i < pipeline.length - 1 && <span className="pipeline-connector" aria-hidden="true" />}
            </div>
          ))}
        </div>
      </section>

      <section id="payroll-payout-reconciliation" className="prep-editorial" aria-labelledby="payroll-heading">
        <div>
          <span className="prep-eyebrow">External payroll stays external</span>
          <h2 id="payroll-heading">Payroll Payout Reconciliation</h2>
          <p>Match external payroll summary exports against bank salary and tax transfers. Finbuks does not calculate payroll, produce payslips or take on payroll-calculation liability.</p>
        </div>
        <div className="prep-editorial-detail">
          <h3>Reconcile payouts, not payroll runs.</h3>
          <ul>
            <li>Use the payroll provider’s summary export and the bank statement.</li>
            <li>Flag differences between expected salary or tax transfers and the amounts that actually left the bank.</li>
            <li>Payroll calculation, filings and payments remain with the external payroll provider.</li>
          </ul>
          <Link href="/pricing">See Growth SME pricing →</Link>
        </div>
      </section>

      <SecurityStrip />
    </main>
  );
}

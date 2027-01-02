const preview = process.env.NEXT_PUBLIC_FINBUKS_PREVIEW === '1';
import Link from 'next/link';
import type { Metadata } from 'next';
import MarketingNav from './marketing-nav';
import SecurityStrip from './security-strip';

const HERO_HEADLINE = 'The AI Month-End Prep Layer for Freelancers, Solo Founders & Small Businesses';
const HERO_SUBHEADLINE = 'Finbuks sits on top of your existing ledger. Match payments to receipts, flag exceptions and send your accountant a pack for sign-off.';

export const metadata: Metadata = {
  title: 'Finbuks — AI Month-End Prep Layer for Freelancers, Solo Founders & Small Businesses',
  description: HERO_SUBHEADLINE,
  alternates: { canonical: '/' },
  openGraph: {
    title: HERO_HEADLINE,
    description: HERO_SUBHEADLINE,
    url: '/'
  }
};

const pipeline = [
  { label: 'Collect', detail: 'Bank feeds, payouts and PDFs' },
  { label: 'Match', detail: 'VAT-aware reconciliation' },
  { label: 'Flag', detail: 'Exceptions only' },
  { label: 'Export', detail: 'Review pack' }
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
          <Link href={preview ? '/how-it-works#sample-preview' : '/start/balance-books'} className="home-cta">
            {preview ? 'Explore a sample month →' : 'Start month-end prep →'}
          </Link>
          <div className="help-trust-row" aria-label="Finbuks capabilities">
            <span>Existing ledger stays in place</span>
            <span>Human review of exceptions</span>
            <span>Reviewer sign-off</span>
          </div>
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

      <section className="prep-editorial month-end-pack" aria-labelledby="month-end-pack-heading">
        <div>
          <span className="prep-eyebrow">Month-end prep</span>
          <h2 id="month-end-pack-heading">Three steps to export</h2>
          <p>Follow a fictional payout from the bank statement to the proposed journal entries.</p>
        </div>
        <div className="help-grid help-grid-primary" aria-label="Finbuks products">
          <Link href={preview ? '/how-it-works#sample-preview' : '/start/balance-books'} className="help-card help-card-primary">
            <div className="help-card-top">
              <span className="help-card-icon" aria-hidden="true">
                <BookCloseIcon />
              </span>
              <span className="help-number">01</span>
              <span className="help-tag">Month-end prep</span>
            </div>
            <div className="help-card-copy">
              <h2>Prepare the month-end pack</h2>
              <p>Keep your current ledger. Review missing receipts, unmatched payments and tax questions with your accountant before posting.</p>
              <ul className="help-card-steps" aria-label="How Prepare the month-end pack works">
                <li>Select country and ledger</li>
                <li>Upload one sample month</li>
                <li>Review exceptions and export</li>
              </ul>
            </div>
            <span className="help-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="prep-editorial market-notes" aria-labelledby="markets-heading">
        <div>
          <span className="prep-eyebrow">Country coverage</span>
          <h2 id="markets-heading">What can I prepare?</h2>
        </div>
        <div>
          <p><strong>United States.</strong> The prep engine matches USD statement rows to ledger entries. State and local sales tax stays with your accountant.</p>
          <p><strong>Georgia (country).</strong> The generic engine can match GEL statement rows when GEL is set as the base currency. There is no Georgian bookkeeping tax mode.</p>
          <p><strong>Estonia, Germany and the UK.</strong> Start with a country preset. Your adviser confirms VAT treatment and handles filing.</p>
          <Link href="/partners">Explore Finbuks for accounting firms →</Link>
        </div>
      </section>
      <SecurityStrip />
    </main>
  );
}

import Link from 'next/link';
import type { Metadata } from 'next';
import SolutionsMenu from './solutions-menu';
import SecurityStrip from './security-strip';

export const metadata: Metadata = {
  title: 'Finbuks — AI Month-End Prep for EU Accounting',
  description: 'Keep your existing ledger. Prepare reconciled records, VAT working papers and audit-ready review exports; your accountant signs off.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Finbuks — AI Month-End Prep for EU Accounting',
    description: 'Keep your existing ledger. Prepare reconciled records, VAT working papers and audit-ready review exports; your accountant signs off.',
    url: '/'
  }
};

const products = [
  {
    number: '01',
    title: 'Prepare your month-end',
    description: 'A review package for your accountant: matched transactions, receipt evidence, open questions and an owner-readable financial summary.',
    href: '/start/balance-books',
    tag: 'Month-end prep',
    steps: ['Keep your current ledger', 'Review reconciliation and VAT working papers', 'Export the review package for accountant sign-off']
  }
];

const secondaryPaths = [
  { title: 'Ongoing bookkeeping preparation', href: '/start/do-bookkeeping' }
];

const pipeline = [
  { label: '1. Collect & Chase Missing Receipts', detail: 'Gather statements, payouts, PDFs and flag missing evidence for follow-up.' },
  { label: '2. Reconcile Bank Feeds, Gateways & EU VAT', detail: 'Match transactions, review VAT treatment and isolate exceptions.' },
  { label: '3. Export Audit-Ready Package to DATEV / SmartAccounts / Lexoffice', detail: 'Deliver the evidence and journal files for review in your existing ledger.' }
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
      <header className="home-nav">
        <Link href="/" className="home-brand home-brand-wordmark" aria-label="Finbuks home">
          <img src="/brand/finbuks-logo-approved-on-dark.png" alt="Finbuks" className="home-wordmark" />
        </Link>
        <nav className="home-menu" aria-label="Main navigation">
          <SolutionsMenu />
          <Link href="/how-it-works">Month-end workflow</Link>
          <Link href="#payroll-payout-reconciliation">Payroll reconciliation</Link>
          <Link href="#accounting-firms">For accounting firms</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/faq">FAQ</Link>
        </nav>
      </header>

      <section className="help-hero">
        <div className="help-intro">
          <h1>The AI Month-End Prep Layer for EU Accounting</h1>
          <p>Turn messy bank feeds, Stripe/Shopify payouts, and scattered PDFs into VAT-reconciled, audit-ready exports for DATEV, SmartAccounts, and Lexoffice—without replacing your existing ledger.</p>
          <p className="prep-availability">Keep DATEV, SmartAccounts, Lexoffice or Xero as your system of record. Supported file inputs and review exports are available; provider-specific imports, live connectors and automated payout matching are subject to validation. VAT worksheets are for your accountant’s review, not filings.</p>
          <Link href="/start/balance-books" className="home-cta">
            Start month-end prep →
          </Link>
          <div className="help-trust-row" aria-label="Finbuks capabilities">
            <span>No ledger migration</span>
            <span>Reviewed by your accountant</span>
            <span>Evidence and owner summary</span>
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
              <span className="pipeline-node">{pipelineIcons[[0, 1, 3][i]]}</span>
              <span className="pipeline-copy">
                <strong>{step.label}</strong>
                <small>{step.detail}</small>
              </span>
              {i < pipeline.length - 1 && <span className="pipeline-connector" aria-hidden="true" />}
            </div>
          ))}
        </div>

        <div className="help-secondary" aria-label="Other ways to start">
          <span className="help-secondary-label">Need something else?</span>
          {secondaryPaths.map((path) => (
            <Link key={path.href} href={path.href} className="help-secondary-link">
              {path.title} →
            </Link>
          ))}
        </div>
      </section>

      <section id="payroll-payout-reconciliation" className="prep-editorial" aria-labelledby="payroll-heading">
        <div>
          <span className="prep-eyebrow">External payroll stays external</span>
          <h2 id="payroll-heading">Payroll Payout Reconciliation</h2>
          <p>Keep running payroll in Personio or your local payroll tool. Bring the summary journal and bank statement into month-end preparation to check net salary transfers and tax or social-security liabilities against bank payments.</p>
        </div>
        <div className="prep-editorial-detail">
          <h3>Reconcile payouts, not payslips.</h3>
          <ul>
            <li>Use summary journals and payment totals rather than employee-level payroll setup.</li>
            <li>Flag differences between expected salary or tax liabilities and actual transfers for review.</li>
            <li>Payroll calculations, statutory filings and payments remain with your provider. Automated payroll-specific matching is subject to pilot validation.</li>
          </ul>
          <Link href="/contact">Discuss payroll payout reconciliation →</Link>
        </div>
      </section>

      <section id="accounting-firms" className="prep-editorial" aria-labelledby="firm-heading">
        <div>
          <span className="prep-eyebrow">For Steuerberater, bookkeepers and accounting firms</span>
          <h2 id="firm-heading">Turn every client’s shoebox into a review queue.</h2>
          <p>Bring scattered statements, payment reports and receipts into one preparation workflow before final ledger review. Across your client portfolio, see which records are ready and which need attention.</p>
        </div>
        <div className="prep-editorial-detail">
          <h3>Less chasing. More professional review.</h3>
          <ul>
            <li>Identify incomplete evidence and reconciliation exceptions by client.</li>
            <li>Prioritise open items and review packs across the portfolio.</li>
            <li>Keep the firm's chart of accounts, ledger and approval authority in place.</li>
          </ul>
          <Link href="/contact">Discuss a firm pilot →</Link>
          <Link href="/firm/portfolio">Open existing firm workspace →</Link>
        </div>
      </section>

      <SecurityStrip />
    </main>
  );
}

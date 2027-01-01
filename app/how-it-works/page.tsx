import Link from 'next/link';
import type { Metadata } from 'next';
import MarketingNav from '../marketing-nav';
import ReconciliationPreview from '../reconciliation-preview';
import SecurityStrip from '../security-strip';

const HERO_HEADLINE = 'The AI Month-End Prep Layer for EU Accounting';
const HERO_SUBHEADLINE = 'Turn messy bank feeds, Wise/Revolut/Stripe payouts, and scattered PDFs into VAT-reconciled, audit-ready exports for SmartAccounts, DATEV, Lexoffice, and Xero—without replacing your existing ledger. Finbuks prepares the close; you or your accountant review only the exceptions and sign off.';

export const metadata: Metadata = {
  title: 'How it works',
  description: HERO_SUBHEADLINE,
  alternates: { canonical: '/how-it-works' }
};

const steps = [
  ['Select Country & Existing Ledger', 'Choose Estonia + SmartAccounts, Germany + Lexoffice / DATEV, United Kingdom + Xero, or EU Cross-Border in about 10 seconds.'],
  ['Upload One Sample Month', 'Add a bank statement CSV or PDF plus receipts, or a Wise/Stripe/PayPal payout export. Full historical trial balances wait until after the preview.'],
  ['Review Flagged Exceptions & Export', 'Download an accountant-ready reconciliation pack. You or your accountant review only the exceptions and sign off.']
];

export default function HowItWorks() {
  return (
    <main className="home-shell month-end-home">
      <MarketingNav current="how-it-works" />
      <article className="solution-rail">
        <section className="solution-hero">
          <p className="prep-eyebrow">How Finbuks works</p>
          <h1>{HERO_HEADLINE}</h1>
          <p className="solution-deck">{HERO_SUBHEADLINE}</p>
          <Link href="/start/balance-books" className="home-cta">Start with one sample month →</Link>
        </section>
        <section className="pr-body how-steps">
          <h2>Three fast steps</h2>
          <ol className="pr-list">
            {steps.map(([title, text]) => <li key={title}><strong>{title}.</strong> {text}</li>)}
          </ol>
          <p className="pr-note">Payroll support is limited to Payroll Payout Reconciliation: matching external payroll summary exports against bank salary and tax transfers, with zero automated payroll calculation.</p>
        </section>
        <ReconciliationPreview />
        <SecurityStrip />
        <p className="pr-note">Questions? <Link href="/faq">Read the FAQ</Link>.</p>
      </article>
    </main>
  );
}

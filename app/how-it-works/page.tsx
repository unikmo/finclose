const preview = process.env.NEXT_PUBLIC_FINBUKS_PREVIEW === '1';
import Link from 'next/link';
import type { Metadata } from 'next';
import MarketingNav from '../marketing-nav';
import ReconciliationPreview from '../reconciliation-preview';
import SecurityStrip from '../security-strip';

const HERO_HEADLINE = 'How month-end prep works';
const HERO_SUBHEADLINE = 'Select a ledger, upload one sample month, then review only the flagged exceptions before export.';

export const metadata: Metadata = {
  title: 'How it works',
  description: HERO_SUBHEADLINE,
  alternates: { canonical: '/how-it-works' }
};

const steps = [
  ['Select country and ledger', 'Pick a one-click preset in about 10 seconds.'],
  ['Upload one sample month', 'Add a bank CSV or PDF, receipts, or a payout export.'],
  ['Review exceptions and export', 'Download the review pack. A person signs off.']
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
          <Link href={preview ? '/how-it-works#sample-preview' : '/start/balance-books'} className="home-cta">Explore the sample month →</Link>
        </section>
        <section className="pr-body how-steps">
          <h2>Three fast steps</h2>
          <ol className="pr-list">
            {steps.map(([title, text]) => <li key={title}><strong>{title}.</strong> {text}</li>)}
          </ol>
        </section>
        <ReconciliationPreview />
        <SecurityStrip />
        <p className="pr-note">Questions? <Link href="/faq">Read the FAQ</Link>.</p>
      </article>
    </main>
  );
}

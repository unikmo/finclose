const preview = process.env.NEXT_PUBLIC_FINBUKS_PREVIEW === '1';
import Link from 'next/link';
import type { Metadata } from 'next';
import MarketingNav from '../marketing-nav';
import SecurityStrip from '../security-strip';
import LeadForm from '../lead-form';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Starter €39/mo, Growth SME €89/mo, and Accounting Firms & Steuerberater from €199/mo.',
  alternates: { canonical: '/pricing' },
  openGraph: { title: 'Finbuks pricing', description: 'Plans from €39/month for month-end prep.', url: '/pricing' }
};

const plans = [
  {
    key: 'starter',
    title: 'Starter (OÜ / UG / Freelancer)',
    monthly: '€39',
    annual: '€349/yr',
    capacity: 'Up to 250 tx/mo',
    features: ['Free 1-month preview', 'Bank, payout and receipt prep', 'VAT-reconciled review export'],
    href: '/start/balance-books',
    cta: 'Start Starter preview →'
  },
  {
    key: 'growth',
    title: 'Growth SME',
    monthly: '€89',
    annual: '€799/yr',
    capacity: 'Up to 1,500 tx/mo',
    features: ['Everything in Starter', 'Higher monthly transaction volume', 'Multi-currency payout matching'],
    href: '/start/balance-books',
    cta: 'Start Growth preview →'
  },
  {
    key: 'firm',
    title: 'Accounting Firms & Steuerberater',
    monthly: '€199',
    annual: null,
    capacity: '10 client entities included, then €15 per extra entity',
    features: ['Multi-client exception queue', '20% partner revenue share', 'Firm review and sign-off workflow'],
    href: '/partners',
    cta: 'See partner plan →'
  }
] as const;

export default function Pricing() {
  return (
    <main className="home-shell month-end-home pricing-shell">
      <MarketingNav current="pricing" />
      <article className="solution-rail">
        <section className="solution-hero pricing-hero">
          <p className="prep-eyebrow">Pricing</p>
          <h1>Month-end prep plans</h1>
          <p className="solution-deck">Keep the existing ledger. Pay for preparation, exception review and export.</p>
        </section>
        <div className="pricing-grid" aria-label="Finbuks plans">
          {plans.map(plan => (
            <section key={plan.key} className={'pricing-card ' + plan.key} aria-labelledby={plan.key + '-heading'}>
              <h2 id={plan.key + '-heading'}>{plan.title}</h2>
              <div className="pricing-amount">
                {plan.key === 'firm' && <small>From </small>}
                <strong>{plan.monthly}</strong>
                <span>/mo</span>
              </div>
              <p className="pricing-annual">{plan.annual ? <>or <strong>{plan.annual}</strong></> : 'Practice plan'}</p>
              <p className="pricing-capacity">{plan.capacity}</p>
              <ul>{plan.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
              <Link href={preview && plan.key !== 'firm' ? '/how-it-works#sample-preview' : plan.href} className="home-cta">{plan.cta}</Link>
            </section>
          ))}
        </div>
        <p className="pricing-note">Starter includes a free 1-month preview. This page does not collect payment.</p>
        {preview ? <p className="pricing-note">Plans are available for preview only. Registration is closed.</p> : <LeadForm source="pricing" />}
        <SecurityStrip />
      </article>
    </main>
  );
}

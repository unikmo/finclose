import Link from 'next/link';
import type { Metadata } from 'next';
import SolutionsMenu from '../solutions-menu';
import SecurityStrip from '../security-strip';

export const metadata: Metadata = {
  title: 'Pricing — Finbuks month-end preparation',
  description: 'Transparent monthly and annual plans for founders, SMEs and accounting firms. Start with a sample reconciliation preview.',
  alternates: { canonical: '/pricing' },
  openGraph: { title: 'Finbuks pricing', description: 'Plans from €39/month; firm plans from €199/month.', url: '/pricing' }
};

const plans = [
  {
    key: 'starter', title: 'Starter', audience: 'OÜ · UG · Freelancer', monthly: '€39', annual: '€349/year',
    capacity: 'Up to 250 transactions/month',
    features: ['Wise, Revolut and Stripe payout splitting', 'EU VAT exception flags', 'Review exports for SmartAccounts, Lexoffice, DATEV or Xero', 'One free sample-month preview'],
    cta: 'Enquire about Starter →', href: '/contact?topic=starter'
  },
  {
    key: 'growth', title: 'Growth SME', audience: 'Growing businesses · Multiple payment sources', monthly: '€89', annual: '€799/year',
    capacity: 'Up to 1,500 transactions/month',
    features: ['Everything in Starter', 'Multi-currency reconciliation', 'Automated missing-receipt chasing', 'Payroll Payout Reconciliation'],
    cta: 'Enquire about Growth →', href: '/contact?topic=growth'
  },
  {
    key: 'firm', title: 'Accounting Firms & Steuerberater', audience: 'Multi-client portfolios', monthly: '€199', annual: null,
    capacity: '10 client entities included · +€15/entity/month',
    features: ['Multi-client exception queue', 'Client review-pack handoff and partner sign-off', '20% recurring partner referral commission, subject to partner agreement'],
    cta: 'Explore partner practice plan →', href: '/partners'
  }
] as const;

export default function Pricing() {
  return (
    <main className="home-shell solution-shell pricing-shell">
      <header className="home-nav">
        <Link href="/" className="home-brand home-brand-wordmark" aria-label="Finbuks home">
          <img src="/brand/finbuks-logo-approved-on-dark.png" alt="Finbuks" className="home-wordmark" />
        </Link>
        <nav className="home-menu" aria-label="Main navigation">
          <SolutionsMenu />
          <Link href="/how-it-works">Month-end workflow</Link>
          <Link href="/pricing" aria-current="page">Pricing</Link>
          <Link href="/faq">FAQ</Link>
        </nav>
      </header>
      <article className="solution-rail">
        <section className="solution-hero pricing-hero">
          <p className="prep-eyebrow">Transparent pricing · Keep your existing ledger</p>
          <h1>Choose a month-end prep plan.</h1>
          <p className="solution-deck">Less time sorting records. More time reviewing exceptions. Your accountant stays in control.</p>
          <Link href="/how-it-works#sample-preview" className="home-cta">Explore the free sample →</Link>
        </section>
        <div className="pricing-grid" aria-label="Finbuks plans">
          {plans.map(plan => (
            <section key={plan.key} className={'pricing-card ' + plan.key} aria-labelledby={plan.key + '-heading'}>
              <p className="prep-eyebrow">{plan.audience}</p>
              <h2 id={plan.key + '-heading'}>{plan.title}</h2>
              <div className="pricing-amount">{plan.key === 'firm' && <small>From </small>}<strong>{plan.monthly}</strong><span>/month</span></div>
              <p className="pricing-annual">{plan.annual ? <>Or <strong>{plan.annual}</strong> upfront</> : 'Monthly practice licensing'}</p>
              <p className="pricing-capacity">{plan.capacity}</p>
              <ul>{plan.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
              <Link href={plan.href} className="home-cta">{plan.cta}</Link>
            </section>
          ))}
        </div>
        <p className="pricing-note">Proposed commercial plans. The zero-upload illustrative preview is free now; a one-month customer sample is subject to controlled pilot access. Native imports, automated gateway and multi-currency coverage, missing-receipt automation and payroll matching require validation before production use. Prices, applicable taxes, confirmed feature scope, plan limits and referral terms are agreed before paid activation. This page does not collect payment.</p>
        <SecurityStrip />
      </article>
    </main>
  );
}

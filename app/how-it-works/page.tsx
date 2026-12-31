import Link from 'next/link';
import type { Metadata } from 'next';
import ReconciliationPreview from '../reconciliation-preview';
import SecurityStrip from '../security-strip';

export const metadata: Metadata = {
  title: 'How it works',
  description: 'Three steps from your existing records to an accountant-ready month-end preparation package.',
  alternates: { canonical: '/how-it-works' }
};

const steps = [
  ['Collect & Chase Missing Receipts', 'Bring bank statements, supported payment gateway exports, receipts and prior ledger records into Finbuks. Flag missing documents for follow-up. Sign in, choose the relevant company and upload current records without switching systems.'],
  ['Reconcile Bank Feeds, Gateways & EU VAT', 'Prepare matched transactions, VAT working papers and an exception list. For externally calculated payroll, include summary journals and payment records for review, not employee details or payroll calculations.'],
  ['Export Audit-Ready Package to DATEV / SmartAccounts / Lexoffice', 'Download the evidence, proposed journals and an Owner Financial Summary for your accountant’s final review. Keep your existing ledger, including Xero. Generic file export is available; native imports and provider connections require validation. VAT worksheets are not tax filings.']
];

export default function HowItWorks() {
  return (
    <main className="pr-shell">
      <header className="pr-nav">
        <Link href="/" className="pr-brand" aria-label="Finbuks home">
          <span className="pr-logo">F</span>
          <span>Finbuks <em>How it works</em></span>
        </Link>
        <nav className="pr-commercial-nav" aria-label="Product navigation"><Link href="/pricing">Pricing</Link><Link href="/faq">FAQ</Link></nav>
      </header>
      <section className="pr-body">
        <h1>Your month-end in three steps</h1>
        <ol className="pr-list">
          {steps.map(([title, text]) => <li key={title}><strong>{title}.</strong> {text}</li>)}
        </ol>
        <ReconciliationPreview />
        <SecurityStrip />
        <p className="pr-note">Questions? <Link href="/faq">Read the FAQ</Link>.</p>
      </section>
    </main>
  );
}

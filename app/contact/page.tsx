import Link from 'next/link';
import type { Metadata } from 'next';
import ContactForm from './ContactForm';
import './contact.css';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Questions about Finbuks? Write to us.',
  alternates: { canonical: '/contact' }
};

export default function Contact({ searchParams }: { searchParams?: { topic?: string | string[] } }) {
  const partnerDemo = searchParams?.topic === 'partners';
  const plan = searchParams?.topic === 'starter' ? 'Starter' : searchParams?.topic === 'growth' ? 'Growth SME' : undefined;
  return (
    <main className="pr-shell">
      <header className="pr-nav">
        <Link href="/" className="pr-brand" aria-label="Finbuks home">
          <span className="pr-logo">F</span>
          <span>Finbuks <em>Contact</em></span>
        </Link>
      </header>
      <section className="pr-body">
        <h1>{partnerDemo ? 'Request a practice demo' : plan ? 'Enquire about ' + plan : 'Contact'}</h1>
        <p className="pr-note">{partnerDemo ? 'Tell us about your practice and current ledger. We’ll discuss the right pilot and how to measure prep time saved. No payment or client financial records are needed.' : plan ? 'Tell us about your current ledger, transaction volume and priorities. We will confirm scope and pilot access before any paid activation.' : 'Questions about how Finbuks works, your account or your data? Write to us and we will reply by email.'}</p>
        <ContactForm partnerDemo={partnerDemo} plan={plan} />
        <p className="pr-note contact-side">
          Or email <a href="mailto:hello@finbuks.com">hello@finbuks.com</a>. See also <Link href="/faq">FAQ</Link> and <Link href="/how-it-works">How it works</Link>.
        </p>
      </section>
    </main>
  );
}

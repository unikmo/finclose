import Link from 'next/link';
import type { Metadata } from 'next';
import ServiceOnboarding from './ServiceOnboarding';
import { resolveOnboardingPreset } from '../../../lib/onboarding-presets';

const SERVICES = new Set(['balance-books', 'do-bookkeeping']);

const SERVICE_METADATA: Record<string, { title: string; description: string }> = {
  'balance-books': {
    title: 'Month-End & Year-End Prep',
    description: 'Prepare a review package without changing your ledger. Your accountant signs off.'
  },
  'do-bookkeeping': {
    title: 'Ongoing Bookkeeping Prep',
    description: 'Prepare transactions and supporting records for review between closes.'
  }
};

export function generateMetadata({ params }: { params: { service: string } }): Metadata {
  const entry = SERVICE_METADATA[params.service];
  if (!entry) {
    return { title: 'Service not found', robots: { index: false, follow: false } };
  }
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: `/start/${params.service}` },
    openGraph: { title: entry.title, description: entry.description, url: `/start/${params.service}` }
  };
}

export default function ServiceStartPage({ params, searchParams }: { params: { service: string }; searchParams?: { preset?: string | string[] } }) {
  if (!SERVICES.has(params.service)) {
    return (
      <main className="service-start-shell">
        <div className="service-start-error">
          <h1>Service not found</h1>
          <Link href="/">← Back to Finbuks</Link>
        </div>
      </main>
    );
  }

  const presetKey = resolveOnboardingPreset(params.service, searchParams?.preset);
  return <ServiceOnboarding key={`${params.service}:${presetKey || 'standard'}`} serviceKey={params.service} presetKey={presetKey} />;
}

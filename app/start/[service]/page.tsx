import Link from 'next/link';
import type { Metadata } from 'next';
import ServiceOnboarding from './ServiceOnboarding';
import MonthEndOnboarding from './MonthEndOnboarding';
import { resolveOnboardingPreset } from '../../../lib/onboarding-presets';

const SERVICES = new Set(['balance-books', 'do-bookkeeping']);

const SERVICE_METADATA: Record<string, { title: string; description: string }> = {
  'balance-books': {
    title: 'Month-End Prep',
    description: 'Select a ledger, upload one sample month, then review flagged exceptions and export.'
  },
  'do-bookkeeping': {
    title: 'Ongoing Bookkeeping',
    description: 'Finbuks keeps your books current between closes.'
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

  if (params.service === 'balance-books') {
    const presetKey = resolveOnboardingPreset(params.service, searchParams?.preset);
    return <MonthEndOnboarding presetKey={presetKey} />;
  }

  return <ServiceOnboarding serviceKey={params.service} />;
}

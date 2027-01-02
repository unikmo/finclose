const preview = process.env.NEXT_PUBLIC_FINBUKS_PREVIEW === '1';
import Link from 'next/link';
import type { Metadata } from 'next';
import MarketingNav from './marketing-nav';
import ReconciliationPreview from './reconciliation-preview';
import SecurityStrip from './security-strip';
import { canonicalSolution, solutions, type SolutionPath } from './solutions-data';
import LeadForm from './lead-form';

export function solutionMetadata(path: SolutionPath): Metadata {
  const page = solutions[path];
  return {
    title: page.headline,
    description: page.subheadline,
    alternates: { canonical: '/' + canonicalSolution(path) },
    openGraph: { title: page.headline, description: page.subheadline, url: '/' + canonicalSolution(path) }
  };
}

export default function SolutionLanding({ path }: { path: SolutionPath }) {
  const page = solutions[path];
  return (
    <main className="home-shell month-end-home solution-shell">
      <MarketingNav />
      <article lang={path === 'steuerberater' ? 'de' : 'en'} className="solution-rail">
        <section className="solution-hero">
          <p className="prep-eyebrow">{page.eyebrow}</p>
          <h1>{page.headline}</h1>
          <p className="solution-deck">{page.subheadline}</p>
          <div className="solution-tags" aria-label="Preparation scope">
            {page.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
          <Link href={preview ? (page.href === '#sample-preview' ? page.href : '/how-it-works#sample-preview') : page.href} className="home-cta">{preview ? (path === 'steuerberater' ? 'Beispiel ansehen (Englisch)' : 'Explore the sample month →') : page.cta}</Link>
          <p className="solution-caveat">{page.caveat}</p>
        </section>
        <section className="solution-workflow" aria-label="Preparation scope">
          <div className="solution-section-heading">
            <p className="prep-eyebrow">{path === 'steuerberater' ? 'KI-Vorbereitung und fachliche Prüfung' : 'AI month-end prep · focused human sign-off'}</p>
            <h2>{path === 'steuerberater' ? 'Vom Beleg zur Freigabe' : page.partnerCta ? 'From client receipts to partner review' : 'Prepared for review. Still under your control.'}</h2>
          </div>
          <div className="solution-columns">
            {page.strengths.map((point, index) => (
              <div className="solution-column" key={point.title}>
                <span className="solution-index">0{index + 1}</span>
                <h3>{point.title}</h3>
                <p>{point.description}</p>
              </div>
            ))}
          </div>
        </section>
        {(path === 'e-residency' || page.href === '#sample-preview') && <ReconciliationPreview />}
        <section className="solution-partner" aria-labelledby="partner-heading">
          <div>
            <p className="prep-eyebrow">{path === 'steuerberater' ? 'Kanzleipreise' : 'Accounting practices'}</p>
            <h2 id="partner-heading">{page.partnerTitle}</h2>
            <p>{page.partnerBody}</p>
          </div>
          <Link className="home-cta" href={preview && (page.partnerCta || path === 'steuerberater') ? '/how-it-works#sample-preview' : page.partnerCta ? '#practice-demo' : '/accounting-firms#practice-demo'}>
            {preview && (page.partnerCta || path === 'steuerberater') ? (path === 'steuerberater' ? 'Beispiel ansehen' : 'View sample entries') : path === 'steuerberater' ? 'Kanzleidemo anfragen' : page.partnerCta ? 'Request a practice demo →' : 'Explore Finbuks for firms →'}
          </Link>
        </section>
        {path === 'partners' && <div id="practice-demo">{preview ? <ReconciliationPreview /> : <LeadForm source="partners" />}</div>}
        <SecurityStrip />
      </article>
    </main>
  );
}

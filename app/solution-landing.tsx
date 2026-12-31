import Link from 'next/link';
import type { Metadata } from 'next';
import SolutionsMenu from './solutions-menu';
import ReconciliationPreview from './reconciliation-preview';
import SecurityStrip from './security-strip';
import { solutions, type SolutionPath } from './solutions-data';

export function solutionMetadata(path: SolutionPath): Metadata {
  const page = solutions[path];
  return { title: page.headline, description: page.subheadline, alternates: { canonical: '/' + path },
    openGraph: { title: page.headline, description: page.subheadline, url: '/' + path } };
}

export default function SolutionLanding({ path }: { path: SolutionPath }) {
  const page = solutions[path];
  return (
    <main className="home-shell solution-shell">
      <header className="home-nav">
        <Link href="/" className="home-brand home-brand-wordmark" aria-label="Finbuks home">
          <img src="/brand/finbuks-logo-approved-on-dark.png" alt="Finbuks" className="home-wordmark" />
        </Link>
        <nav className="home-menu" aria-label="Main navigation">
          <SolutionsMenu />
          <Link href="/how-it-works">Month-end workflow</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/faq">FAQ</Link>
        </nav>
      </header>
      <article className="solution-rail">
        <section className="solution-hero">
          <p className="prep-eyebrow">{page.eyebrow}</p>
          <h1>{page.headline}</h1>
          <p className="solution-deck">{page.subheadline}</p>
          <div className="solution-tags" aria-label="Preparation scope">
            {page.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
          <Link href={page.href} className="home-cta">{page.cta}</Link>
          <p className="solution-caveat">{page.caveat}</p>
        </section>
        <section className="solution-workflow" aria-label="Three reasons to choose Finbuks">
          <div className="solution-section-heading">
            <p className="prep-eyebrow">AI month-end prep · focused human sign-off</p>
            <h2>Better prepared. Still in control.</h2>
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
        {path === 'e-residency' && <ReconciliationPreview />}
        <section className="solution-partner" aria-labelledby="partner-heading">
          <div>
            <p className="prep-eyebrow">Accounting practices</p>
            <h2 id="partner-heading">{page.partnerTitle}</h2>
            <p>{page.partnerBody}</p>
          </div>
          <Link className="home-cta" href={page.partnerCta ? '/contact?topic=partners' : '/partners'}>{page.partnerCta ? 'Request a Practice Demo →' : 'Explore Finbuks for firms →'}</Link>
        </section>
        <SecurityStrip />
      </article>
    </main>
  );
}

import Link from 'next/link';
import SolutionsMenu from './solutions-menu';

export default function MarketingNav({ current }: { current?: string }) {
  return (
    <header className="home-nav">
      <Link href="/" className="home-brand home-brand-wordmark" aria-label="Finbuks home">
        <img src="/brand/finbuks-logo-approved-on-dark.png" alt="Finbuks" className="home-wordmark" />
      </Link>
      <nav className="home-menu" aria-label="Main navigation">
        <SolutionsMenu />
        <Link href="/how-it-works" aria-current={current === 'how-it-works' ? 'page' : undefined}>How it works</Link>
        <Link href="/pricing" aria-current={current === 'pricing' ? 'page' : undefined}>Pricing</Link>
        <Link href="/faq">FAQ</Link>
      </nav>
    </header>
  );
}

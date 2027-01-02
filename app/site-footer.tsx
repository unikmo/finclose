import Link from 'next/link';
import FinbuksWordmark from './finbuks-wordmark';
import { canonicalSolution, solutionDirectory } from './solutions-data';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link href="/" aria-label="Finbuks home">
            <FinbuksWordmark className="site-footer-wordmark" />
          </Link>
        </div>

        <nav className="site-footer-nav" aria-label="Footer navigation">
          <div>
            <strong>Product</strong>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/faq">FAQ</Link>
            {process.env.NEXT_PUBLIC_FINBUKS_PREVIEW === '1' && <a href="/coverage">Market coverage</a>}
          </div>
          <div>
            <strong>Solutions</strong>
            {solutionDirectory.map(solution => (
              <Link key={canonicalSolution(solution.path)} href={'/' + canonicalSolution(solution.path)}>{solution.title}</Link>
            ))}
          </div>
          <div>
            <strong>Legal</strong>
            <Link href="/legal">Legal notice</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </nav>

        <div className="site-footer-note">
          <span>Finbuks prepares the close. Your existing ledger stays in place.</span>
          <span>No automatic filing, payment or external posting.</span>
        </div>
      </div>
    </footer>
  );
}

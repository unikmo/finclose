import Link from 'next/link';
import { solutionDirectory } from './solutions-data';

export default function SolutionsMenu() {
  return (
    <details className="solutions-menu">
      <summary>Solutions <span aria-hidden="true">⌄</span></summary>
      <div className="solutions-menu-list" aria-label="Finbuks solutions">
        {solutionDirectory.map(solution => (
          <Link key={solution.path} href={'/' + solution.path}>{solution.title}</Link>
        ))}
      </div>
    </details>
  );
}

import Link from 'next/link';
import { canonicalSolution, solutionDirectory } from './solutions-data';

export default function SolutionsMenu() {
  return (
    <details className="solutions-menu">
      <summary>Solutions <span aria-hidden="true">⌄</span></summary>
      <div className="solutions-menu-list" aria-label="Finbuks solutions">
        {solutionDirectory.map(solution => (
          <Link key={canonicalSolution(solution.path)} href={'/' + canonicalSolution(solution.path)}>{solution.title}</Link>
        ))}
      </div>
    </details>
  );
}

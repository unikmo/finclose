import SolutionLanding, { solutionMetadata } from '../solution-landing';

export const metadata = solutionMetadata('georgia');

export default function Page() {
  return <SolutionLanding path="georgia" />;
}

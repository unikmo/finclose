import SolutionLanding, { solutionMetadata } from '../solution-landing';

export const metadata = solutionMetadata('uk');

export default function Page() {
  return <SolutionLanding path="uk" />;
}

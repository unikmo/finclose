import SolutionLanding, { solutionMetadata } from '../solution-landing';

export const metadata = solutionMetadata('usa');

export default function Page() {
  return <SolutionLanding path="usa" />;
}

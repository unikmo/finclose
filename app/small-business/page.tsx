import SolutionLanding, { solutionMetadata } from '../solution-landing';

export const metadata = solutionMetadata('small-business');

export default function Page() {
  return <SolutionLanding path="small-business" />;
}

import SolutionLanding, { solutionMetadata } from '../solution-landing';

export const metadata = solutionMetadata('partners');

export default function Page() {
  return <SolutionLanding path="partners" />;
}

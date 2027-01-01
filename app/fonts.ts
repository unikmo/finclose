import { Source_Sans_3, Source_Serif_4 } from 'next/font/google';

// CariFive (https://carifive.de/styles.css and /editorial-header.css) sets
// headings in Georgia and body copy in system-ui. Georgia is not redistributable,
// so these Google faces are downloaded at build time and self-hosted by next/font.
export const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
  variable: '--font-serif'
});

export const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  display: 'swap',
  variable: '--font-sans'
});

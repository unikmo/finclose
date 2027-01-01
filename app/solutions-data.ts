import { onboardingHref } from '../lib/onboarding-presets';

export const solutionDirectory = [
  { path: 'e-residency', title: 'Estonian e-Residency' },
  { path: 'germany', title: 'Germany' },
  { path: 'uk', title: 'United Kingdom' },
  { path: 'cross-border', title: 'Cross-Border EU' },
  { path: 'partners', title: 'Accounting Firms' }
] as const;

export type SolutionPath = typeof solutionDirectory[number]['path'];

type Solution = {
  eyebrow: string;
  headline: string;
  subheadline: string;
  cta: string;
  href: string;
  tags: string[];
  strengths: { title: string; description: string }[];
  partnerTitle: string;
  partnerBody: string;
  caveat: string;
  partnerCta?: boolean;
};

export const solutions: Record<SolutionPath, Solution> = {
  'e-residency': {
    eyebrow: 'OÜ founders',
    headline: 'Month-end prep for e-Residency founders',
    subheadline: 'Clean payouts, prepare KMD and annual-report papers, then keep a human check before sign-off.',
    cta: 'Start e-Residency month-end prep →',
    href: onboardingHref('e-residency'),
    tags: ['Estonia', 'SmartAccounts', 'Merit Aktiva'],
    strengths: [
      { title: 'Payout cleanup', description: 'Match statements, receipts and processor fees. Flag items a person must decide.' },
      { title: 'KMD and annual report', description: 'Prepare VAT papers and the evidence pack. Filings stay with you or your accountant.' },
      { title: 'Focused human check', description: 'Review only the exceptions. The existing ledger stays in place.' }
    ],
    partnerTitle: 'For e-Residency firms',
    partnerBody: 'Prepare several companies in one queue before ledger review.',
    caveat: 'Native ledger imports stay subject to validation. Your accountant confirms VAT and filings.'
  },
  germany: {
    eyebrow: 'Freiberufler · UG · GmbH',
    headline: 'Month-end prep for German companies',
    subheadline: 'Prepare review packs with reverse-charge checks. Keep the ledger and adviser in control.',
    cta: 'Start German month-end prep →',
    href: onboardingHref('germany'),
    tags: ['Germany', 'Lexoffice', 'sevDesk', 'DATEV'],
    strengths: [
      { title: 'Bank, payout and receipts', description: 'Gather statements, payouts and invoices before adviser review.' },
      { title: 'Reverse-charge checks', description: 'Collect evidence for your adviser to check §13b treatment.' },
      { title: 'Evidence for GoBD review', description: 'Hand over journals, evidence and an audit trail without migrating the ledger.' }
    ],
    partnerTitle: 'For Steuerberater teams',
    partnerBody: 'Triage client packs, reverse-charge questions and missing receipts before sign-off.',
    caveat: 'Preparation for review, not tax advice or a VAT filing.'
  },
  uk: {
    eyebrow: 'Ltd companies',
    headline: 'Month-end prep for UK companies',
    subheadline: 'Split processor fees, prepare CT600 evidence, and keep the current ledger as record.',
    cta: 'Start UK month-end prep →',
    href: onboardingHref('uk'),
    tags: ['United Kingdom', 'Xero', 'FreeAgent'],
    strengths: [
      { title: 'Fee splitting', description: 'Separate explicit fees and flag payouts that do not match.' },
      { title: 'VAT evidence', description: 'Produce review evidence. Final VAT calls stay with your accountant.' },
      { title: 'Year-end pack', description: 'Export a review pack ahead of CT600 and Companies House prep. Finbuks does not file.' }
    ],
    partnerTitle: 'For UK practices',
    partnerBody: 'See client readiness and outstanding evidence before final review.',
    caveat: 'Native ledger imports require validation.'
  },
  'cross-border': {
    eyebrow: 'Multi-currency EU entities',
    headline: 'Month-end prep across EU borders',
    subheadline: 'Prepare multi-currency payouts, then leave jurisdiction decisions with the local adviser.',
    cta: 'Start cross-border month-end prep →',
    href: onboardingHref('cross-border'),
    tags: ['NL BV', 'IE Ltd', 'Wise / Revolut / Stripe'],
    strengths: [
      { title: 'Multi-currency trail', description: 'Keep each currency visible, separate fees and flag FX differences.' },
      { title: 'VAT questions', description: 'Surface reverse-charge and VAT ID questions for the filing adviser.' },
      { title: 'Local adviser decides', description: 'Prepare the review file. The adviser confirms jurisdiction and currency.' }
    ],
    partnerTitle: 'For international advisers',
    partnerBody: 'Give each client an evidence-first pack. Country decisions stay local.',
    caveat: 'A preset is a workflow choice, not a tax jurisdiction.'
  },
  partners: {
    eyebrow: 'Practice demo',
    headline: 'Month-end prep for accounting firms & Steuerberater',
    subheadline: 'Turn each client’s shoebox of receipts into a review pack. Your team works through one exception queue and keeps final sign-off.',
    cta: 'Request a practice demo →',
    href: '#practice-demo',
    tags: ['Multi-client queue', 'Evidence requests', 'Partner sign-off'],
    strengths: [
      { title: 'Collect missing receipts', description: 'Match each client’s statements to documents. Group the missing receipts into one request for that client.' },
      { title: 'Review exceptions', description: 'See which clients need attention. Check unmatched payouts, missing invoices and tax questions before closing the month.' },
      { title: 'Keep final sign-off', description: 'Your reviewer approves the proposed entries. Your firm keeps its ledger and controls posting and filing.' }
    ],
    partnerTitle: '€199 per month for 10 client entities',
    partnerBody: 'Each additional entity costs €15 per month. Referring firms can receive a 20% recurring share, subject to written agreement.',
    caveat: 'Use sample records for the demo. Leave client data out of your request.',
    partnerCta: true
  }
};

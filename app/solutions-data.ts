import { onboardingHref } from '../lib/onboarding-presets';

export const solutionDirectory = [
  { path: 'e-residency', title: 'Estonian e-Residency' },
  { path: 'germany', title: 'Germany' },
  { path: 'uk', title: 'United Kingdom' },
  { path: 'cross-border', title: 'Cross-Border EU' },
  { path: 'partners', title: 'Accounting partners' }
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
      { title: 'Reverse-charge checks', description: 'Flag §13b items with evidence attached. Your adviser decides treatment.' },
      { title: 'GoBD-aligned exports', description: 'Hand over journals, evidence and an audit trail without migrating the ledger.' }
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
    eyebrow: 'Accounting practices',
    headline: 'Exception queue for accounting partners',
    subheadline: 'Prepare each client pack so your team reviews exceptions and keeps sign-off.',
    cta: 'Talk to us about a partner practice →',
    href: '/contact?topic=partners',
    tags: ['Multi-client queue', 'Partner sign-off', '20% referral share'],
    strengths: [
      { title: 'Client exception queue', description: 'See which packs are ready and which still need evidence or matching.' },
      { title: 'Firm keeps sign-off', description: 'Your team decides treatment. Nothing posts to the external ledger.' },
      { title: 'Referral share', description: 'Referring practices can receive a 20% recurring share, subject to agreement.' }
    ],
    partnerTitle: 'Start with one conversation',
    partnerBody: 'Tell us client count, ledger and bottleneck before any paid engagement.',
    caveat: 'Commercial terms are agreed in writing before activation.',
    partnerCta: true
  }
};

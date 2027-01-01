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
    eyebrow: 'Estonian e-Residency · OÜ · SmartAccounts / Merit Aktiva',
    headline: 'Month-end prep for Estonian e-Residency OÜ founders',
    subheadline: 'Clean up Wise, Revolut and Stripe payouts, prepare KMD working papers and the annual report (majandusaasta aruanne) pack, then keep a focused human check before SmartAccounts or Merit Aktiva sign-off.',
    cta: 'Start e-Residency month-end prep →',
    href: onboardingHref('e-residency'),
    tags: ['Estonia (OÜ / e-Residency)', 'SmartAccounts', 'Merit Aktiva'],
    strengths: [
      { title: 'Wise, Revolut and Stripe cleanup', description: 'Bring payout exports, bank statements and receipts together. Match supported lines, separate processor fees, and flag items that need a person to decide.' },
      { title: 'KMD and annual report prep', description: 'Prepare VAT working papers for KMD review and assemble the evidence pack used for the majandusaasta aruanne. Filings stay with you or your accountant.' },
      { title: 'Focused human check', description: 'You or your Estonian accountant review only the exceptions. Finbuks prepares the close; it does not replace SmartAccounts or Merit Aktiva.' }
    ],
    partnerTitle: 'For e-Residency accounting firms',
    partnerBody: 'Use Finbuks as a preparation layer across multiple OÜs before SmartAccounts or Merit Aktiva review. See missing evidence and reconciliation exceptions in one queue.',
    caveat: 'Supported file inputs and review exports are available. Native SmartAccounts or Merit Aktiva imports stay subject to validation. Your accountant confirms VAT treatment and filings.'
  },
  germany: {
    eyebrow: 'Germany · Freiberufler · UG · GmbH',
    headline: 'Month-end prep for German Freiberufler, UGs and GmbHs',
    subheadline: 'Prepare Lexoffice, sevDesk and DATEV review packs with §13b reverse-charge checks and GoBD-aligned exports. Keep your existing ledger and your Steuerberater in control.',
    cta: 'Start German month-end prep →',
    href: onboardingHref('germany'),
    tags: ['Germany', 'Lexoffice', 'sevDesk', 'DATEV'],
    strengths: [
      { title: 'Bank, payout and receipt records', description: 'Gather statements, Stripe or PayPal exports and invoices. Identify matching candidates, fees and missing documents before the Steuerberater review.' },
      { title: '§13b reverse-charge checks', description: 'Flag potential reverse-charge items for professional review, with the supporting evidence attached. Your adviser decides the treatment and any submission.' },
      { title: 'GoBD-aligned exports', description: 'Hand over proposed journals, source evidence and an audit trail for review in Lexoffice, sevDesk or DATEV without migrating the ledger.' }
    ],
    partnerTitle: 'For Steuerberater and bookkeeping teams',
    partnerBody: 'Triage client review packs, §13b questions and missing receipts before the final month-end sign-off.',
    caveat: 'This is preparation for review, not tax advice or a VAT filing. Native DATEV, Lexoffice or sevDesk imports require validation.'
  },
  uk: {
    eyebrow: 'United Kingdom · Ltd companies · Xero / FreeAgent',
    headline: 'Month-end prep for UK limited companies',
    subheadline: 'Split Stripe and Shopify fees, prepare the evidence pack for CT600 and Companies House review, and keep Xero or FreeAgent as the system of record.',
    cta: 'Start UK month-end prep →',
    href: onboardingHref('uk'),
    tags: ['United Kingdom (Ltd)', 'Xero', 'FreeAgent'],
    strengths: [
      { title: 'Stripe and Shopify fee splitting', description: 'Organise statements, Stripe and Shopify exports and receipts. Separate explicit fees and flag payouts or documents that do not match.' },
      { title: 'VAT and evidence review', description: 'Produce review evidence for VAT items and exceptions. Final VAT determinations stay with your accountant.' },
      { title: 'CT600 and Companies House prep', description: 'Export a review pack for the accountant’s Xero or FreeAgent workflow ahead of CT600 and Companies House preparation. Finbuks does not file those returns.' }
    ],
    partnerTitle: 'For UK accountants and outsourced bookkeeping firms',
    partnerBody: 'See client readiness and outstanding evidence before final review. Keep the normal Xero or FreeAgent workflow in place.',
    caveat: 'Supported file inputs and generic review exports are available. Native Xero or FreeAgent imports require validation.'
  },
  'cross-border': {
    eyebrow: 'Cross-border EU · NL BV · IE Ltd · multi-currency entities',
    headline: 'Month-end prep for EU remote founders billing across borders',
    subheadline: 'Prepare Wise, Revolut and Stripe records for NL BVs, IE Ltds and other multi-currency EU entities, then leave jurisdiction decisions with the local adviser.',
    cta: 'Start cross-border month-end prep →',
    href: onboardingHref('cross-border'),
    tags: ['NL BV', 'IE Ltd', 'Wise / Revolut / Stripe'],
    strengths: [
      { title: 'Multi-currency payout trail', description: 'Bring Wise, Revolut and Stripe exports together with receipts. Keep each currency visible, separate available fee columns and flag FX differences.' },
      { title: 'Cross-border VAT questions', description: 'Surface reverse-charge and evidence questions, including counterparty VAT ID and local treatment, for the adviser who owns the filing.' },
      { title: 'Local adviser stays in charge', description: 'Prepare a review file for the BV, Ltd or other EU entity. The adviser confirms jurisdiction, accounting currency and filing position.' }
    ],
    partnerTitle: 'For advisers with internationally active clients',
    partnerBody: 'Give each client an evidence-first review package and keep country-specific decisions with the appropriate local specialist.',
    caveat: 'A cross-border preset is a workflow choice, not a tax jurisdiction. Select the entity’s actual country with your adviser.'
  },
  partners: {
    eyebrow: 'Tax advisors · Steuerberater · e-Residency accounting firms',
    headline: 'A multi-client exception queue for accounting partners',
    subheadline: 'Finbuks prepares each client’s month-end pack so your team reviews exceptions, keeps sign-off, and can earn a 20% recurring referral revenue share.',
    cta: 'Talk to us about a partner practice →',
    href: '/contact?topic=partners',
    tags: ['Multi-client exception queue', 'Partner sign-off', '20% recurring referral share'],
    strengths: [
      { title: 'Multi-client exception queue', description: 'See which client packs are ready and which still need evidence, VAT answers or payout matching before anyone opens DATEV, SmartAccounts or Xero.' },
      { title: 'Keep the firm’s ledger and sign-off', description: 'Your team decides the accounting treatment. Finbuks prepares work for review and does not post to the external ledger or file returns.' },
      { title: '20% recurring referral revenue share', description: 'Referring practices can receive a 20% recurring share of referred subscription revenue, subject to the partner agreement.' }
    ],
    partnerTitle: 'Start with one practice conversation',
    partnerBody: 'Tell us the client count, ledger and main bottleneck. We will discuss the preparation workflow, pilot scope and partner terms before any paid engagement.',
    caveat: 'Partner revenue share is recurring and referral-based. Confirmed commercial terms are agreed in writing before activation.',
    partnerCta: true
  }
};

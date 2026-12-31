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
  eyebrow: string; headline: string; subheadline: string; cta: string; href: string;
  tags: string[]; strengths: { title: string; description: string }[];
  partnerTitle: string; partnerBody: string; caveat: string; partnerCta?: boolean;
};

export const solutions: Record<SolutionPath, Solution> = {
  'e-residency': {
    eyebrow: 'Estonian e-Residency · Your OÜ · SmartAccounts',
    headline: 'Monthly Bookkeeping Prep for Estonian e-Residents on SmartAccounts',
    subheadline: 'Stop paying €200+/month for routine data entry—and stop spending weekends matching Wise, Revolut, and Stripe payouts. Finbuks prepares receipt reconciliation and EU VAT working papers so you (or your year-end accountant) can focus on the exceptions.',
    cta: 'Prep My OÜ Month-End Free →', href: onboardingHref('e-residency'),
    tags: ['Estonia (OÜ)', 'SmartAccounts', 'EUR + foreign currencies'],
    strengths: [
      { title: 'Multi-Currency & Gateway Cleanup', description: 'Bring Wise, Revolut, PayPal and Stripe statement exports and PDF invoices together. Match supported records, separate explicit processor fees, and flag foreign-currency differences for review.' },
      { title: 'Estonian & EU VAT Readiness', description: 'Prepare reverse-charge B2B service working papers and a review checklist for OSS, distance-selling thresholds and missing counterparty VAT IDs before KMD preparation.' },
      { title: 'Focused Human-in-the-Loop Sign-Off', description: 'Keep yourself or your chosen Estonian accountant in control of final decisions, KMD and the annual report (majandusaasta aruanne), with clear evidence and exceptions instead of a shoebox.' }
    ],
    partnerTitle: 'For e-Residency accounting partners',
    partnerBody: 'Use Finbuks as a preparation layer for multiple OÜs before SmartAccounts or Merit Aktiva review. Prioritise missing evidence and reconciliation exceptions across your client portfolio.',
    caveat: 'Start a free preparation workspace. Savings depend on your current provider and workload. Supported file inputs and generic review exports are available; automated FX matching, OSS thresholds, VAT-ID validation and native SmartAccounts/Merit imports are not yet verified. Your accountant confirms all VAT treatment and filings.'
  },
  germany: {
    eyebrow: 'Germany · UGs · GmbHs · Freiberufler',
    headline: 'Clean Month-End Prep for German UGs, GmbHs & Freiberufler',
    subheadline: 'Stop paying expensive Steuerberater hourly rates for basic receipt matching. Finbuks prepares Stripe, PayPal and bank-statement reconciliation with §13b reverse-charge review—creating evidence and proposed journals for Lexoffice or DATEV sign-off.',
    cta: 'Prep My German Month-End Free →', href: onboardingHref('germany'),
    tags: ['Germany', 'Lexoffice / DATEV', 'sevDesk via files'],
    strengths: [
      { title: 'Receipts, payouts and bank records', description: 'Gather statement exports, Stripe and PayPal records and invoices; identify matching candidates, fees and missing documents before sending the pack to your Steuerberater.' },
      { title: '§13b and VAT review', description: 'Prepare potential reverse-charge items for professional review, along with VAT evidence and exceptions. Your adviser decides the actual treatment and submissions.' },
      { title: 'Keep your current ledger', description: 'Hand over proposed journals and supporting evidence for review in Lexoffice, DATEV or sevDesk, without migrating your accounts or replacing your Steuerberater.' }
    ],
    partnerTitle: 'For German Steuerberater and bookkeeping teams',
    partnerBody: 'Triage multiple client review packs and missing receipts in one workspace before the final month-end sign-off.',
    caveat: 'Start free; no ledger migration. Supported file workflows and generic journal exports are available. Native DATEV/Lexoffice/sevDesk imports, §13b rule coverage and full gateway reconciliation require validation; this is not tax advice or a VAT filing.'
  },
  uk: {
    eyebrow: 'United Kingdom · Ltd companies · Xero',
    headline: 'Automated Month-End Prep for UK Ltds on Xero',
    subheadline: 'Keep your books spotless all year without heavy monthly bookkeeping retainers. Finbuks prepares Stripe/Shopify payout reconciliation, flags UK VAT review items and hands your accountant a clean evidence package for CT600 and Companies House sign-off.',
    cta: 'Prep My UK Month-End Free →', href: onboardingHref('uk'),
    tags: ['United Kingdom (Ltd)', 'Xero', 'FreeAgent via files'],
    strengths: [
      { title: 'Gateway and bank clean-up', description: 'Organise statements, Stripe/Shopify exports and receipts. Separate explicit fees and flag payouts or documents that do not match.' },
      { title: 'UK VAT preparation', description: 'Produce review evidence for VAT items, exceptions and potential edge cases. Keep final VAT determinations with your accountant.' },
      { title: 'Year-end handoff without switching', description: 'Export a review pack for your accountant’s Xero or FreeAgent workflow, ahead of the accountant’s CT600 and Companies House preparation.' }
    ],
    partnerTitle: 'For UK accountants and outsourced bookkeeping firms',
    partnerBody: 'See client readiness and outstanding evidence before final review. Keep your normal Xero or FreeAgent workflow in place.',
    caveat: 'Start free. Supported file inputs and generic review exports are available. Full gateway matching, UK VAT rules and native Xero/FreeAgent imports are not verified; Finbuks does not file CT600 or Companies House returns.'
  },
  'cross-border': {
    eyebrow: 'Cross-Border EU · Remote founders · Multiple currencies',
    headline: 'Multi-Currency Bookkeeping Prep for Cross-Border EU Companies',
    subheadline: 'Built for founders operating lean European entities across Wise, Revolut, and Stripe. Finbuks prepares FX payout reconciliation and EU reverse-charge review so your local advisor can focus on the exceptions.',
    cta: 'Prep My Cross-Border Month-End Free →', href: onboardingHref('cross-border'),
    tags: ['Cross-Border EU', 'Multi-Currency', 'NL BV · IE Ltd · EU entities'],
    strengths: [
      { title: 'Give every currency a clear trail', description: 'Bring supported Wise, Revolut and Stripe exports together with receipts. Preserve each currency, separate available fee columns and flag FX differences instead of combining incompatible totals.' },
      { title: 'EU cross-border VAT review', description: 'Surface reverse-charge and evidence questions for your local adviser, including counterparty VAT ID and applicable local treatment.' },
      { title: 'Local adviser stays in charge', description: 'Prepare a review file for your BV, Ltd or other EU entity. Your adviser confirms the actual jurisdiction, accounting currency and filing position.' }
    ],
    partnerTitle: 'For advisers with internationally active clients',
    partnerBody: 'Give each client an evidence-first review package and keep country-specific decisions with the appropriate local specialist.',
    caveat: 'Start free using supported file formats; a cross-border preset is not a tax jurisdiction. Automatic currency conversion, country-specific VAT/OSS checks and native imports require validation; select the entity’s actual jurisdiction with your adviser.'
  },
  partners: {
    eyebrow: 'Steuerberater · Tax advisers · Accounting practices',
    headline: 'Eliminate the Client Shoebox Problem Across Your Entire Practice',
    subheadline: 'Let Finbuks organise missing receipts, payment-gateway payout review and VAT anomalies before your team opens DATEV, SmartAccounts, or Xero—targeting up to 70% less month-end prep time while keeping full partner sign-off.',
    cta: 'Request a Practice Demo →', href: '/contact?topic=partners',
    tags: ['Multi-client portfolio', 'Exception-first review', 'Partner sign-off'],
    strengths: [
      { title: 'One inbox for client evidence', description: 'Organise client review packs and identify missing documents for follow-up, instead of manually checking scattered PDFs and exports.' },
      { title: 'Prioritise the exceptions', description: 'Review client readiness indicators, unresolved transactions and VAT questions; prepare journal and evidence files for your existing accounting workflow.' },
      { title: 'Retain partner control', description: 'Your team decides final accounting treatment and confirms the ledger. Finbuks prepares work for review, not external postings or statutory filings.' }
    ],
    partnerTitle: 'Start with one practice pilot',
    partnerBody: 'Tell us about your practice’s client count, ledger and main bottleneck. We’ll discuss the preparation workflow, pilot scope and a baseline for measuring actual time saved—before any paid engagement.',
    caveat: 'The 70% figure is a pilot target, not a measured result or guarantee. Automation coverage and native provider integrations vary and require validation. Your firm controls final sign-off.',
    partnerCta: true
  }
};

import { onboardingHref } from '../lib/onboarding-presets';

export const solutionDirectory = [
  { path: 'e-residency', title: 'Estonian e-Residency' },
  { path: 'germany', title: 'Germany' },
  { path: 'uk', title: 'United Kingdom' },
  { path: 'cross-border', title: 'Cross-Border EU' },
  { path: 'partners', title: 'Accounting Firms' },
  {"path":"usa","title":"United States"},{"path":"georgia","title":"Georgia (country)"},{"path":"solo-freelance","title":"Solo & freelance"},{"path":"small-business","title":"Small businesses"},{"path":"steuerberater","title":"Steuerberater"}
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

  "usa": {
    "eyebrow": "United States",
    "headline": "US sales tax and payout prep for small businesses",
    "subheadline": "A Stripe deposit can hide refunds, fees and tax collected for several states. Rebuild the payout before your accountant reviews the sales tax liability.",
    "cta": "Inspect a sample payout",
    "href": "#sample-preview",
    "tags": [
      "Bank deposits",
      "Marketplace sales",
      "Sales tax review"
    ],
    "strengths": [
      {
        "title": "Start with gross sales",
        "description": "Tie the processor statement to the bank deposit. Keep fees and refunds on separate lines so a net payout never stands in for revenue."
      },
      {
        "title": "Separate facilitator sales",
        "description": "Identify which orders a marketplace handled. Keep exemption certificates and destination evidence with the transactions your reviewer needs to check."
      },
      {
        "title": "Explain the balance",
        "description": "Compare tax collected with remittances. The pilot checks narrow retail examples for Texas, Massachusetts and Michigan. Local rates and nexus require evidence."
      }
    ],
    "caveat": "The sample uses illustrative data. No nationwide tax determination, filing or QuickBooks posting.",
    "partnerTitle": "Review this workflow with your accounting firm",
    "partnerBody": "Bring a sample month to a practice demo. Agree on the evidence your reviewer needs and who will approve the entries."
  },
  "georgia": {
    "eyebrow": "Georgia (country)",
    "headline": "Month-end prep for businesses in Georgia",
    "subheadline": "Paid in dollars but settled in lari? Document the invoice, conversion date and bank charges behind each GEL deposit.",
    "cta": "See how a payout breaks down",
    "href": "#sample-preview",
    "tags": [
      "Georgia",
      "GEL settlement",
      "Currency evidence"
    ],
    "strengths": [
      {
        "title": "Keep both amounts",
        "description": "Retain the invoice currency and the actual lari received. A conversion at the bank and an intermediary charge can explain different parts of the gap."
      },
      {
        "title": "Document the rate",
        "description": "The private pilot retrieves dated National Bank of Georgia quotes. A missing quote stays open for review. Your accountant decides which rate applies."
      },
      {
        "title": "Flag the VAT question",
        "description": "Separate ordinary domestic sales from exported services and special cases. Share the contract and customer location before deciding VAT treatment."
      }
    ],
    "caveat": "The sample illustrates reconciliation. Georgian filing and native local ledger imports are unavailable.",
    "partnerTitle": "Review this workflow with your accounting firm",
    "partnerBody": "Bring a sample month to a practice demo. Agree on the evidence your reviewer needs and who will approve the entries."
  },
  "solo-freelance": {
    "eyebrow": "Solo & freelance",
    "headline": "Month-end bookkeeping prep for freelancers",
    "subheadline": "Explain short payments, find missing subscription receipts and separate personal purchases before sending records to your accountant.",
    "cta": "Walk through a sample payment",
    "href": "#sample-preview",
    "tags": [
      "Client invoices",
      "Subscription receipts",
      "Mixed spending"
    ],
    "strengths": [
      {
        "title": "Explain the short payment",
        "description": "Compare what the client owed with the payout statement. Keep processor charges separate from unpaid invoice balances."
      },
      {
        "title": "Find the right receipt",
        "description": "Use the date and merchant to locate a subscription renewal. Flag the charge if the invoice still sits in another inbox."
      },
      {
        "title": "Mark private spending",
        "description": "Identify mixed-use expenses for your accountant. Leave the deductible share open until you can document it."
      }
    ],
    "caveat": "Explore the example without uploading client files. Your advisor decides deductibility.",
    "partnerTitle": "Review this workflow with your accounting firm",
    "partnerBody": "Bring a sample month to a practice demo. Agree on the evidence your reviewer needs and who will approve the entries."
  },
  "small-business": {
    "eyebrow": "Small businesses",
    "headline": "Month-end prep for small business teams",
    "subheadline": "Reconcile store payouts, supplier bills and recurring debits. Give each open item an owner before the monthly review.",
    "cta": "Explore a sample close",
    "href": "#sample-preview",
    "tags": [
      "Store payouts",
      "Supplier evidence",
      "Recurring debits"
    ],
    "strengths": [
      {
        "title": "Reconcile sales channels",
        "description": "Compare gross orders, refunds and fees across payout batches. Mark settlement delays so the next month starts with a clear carryover."
      },
      {
        "title": "Resolve missing bills",
        "description": "Group missing supplier invoices by purchaser. Record the business purpose while the team still remembers the purchase."
      },
      {
        "title": "Catch duplicate charges",
        "description": "Check repeated charges against subscriptions and supplier invoices. Ask the purchaser to confirm whether two similar payments were intentional."
      }
    ],
    "caveat": "The example uses sample records. Your reviewer approves entries and handles filings.",
    "partnerTitle": "Review this workflow with your accounting firm",
    "partnerBody": "Bring a sample month to a practice demo. Agree on the evidence your reviewer needs and who will approve the entries."
  },
  "steuerberater": {
    "eyebrow": "Steuerberater",
    "headline": "Monatsabschluss vorbereiten für Steuerkanzleien",
    "subheadline": "Bündeln Sie fehlende Belege und ungeklärte Sammelzahlungen je Mandat. So bleiben weniger Rückfragen für die fachliche Prüfung.",
    "cta": "Kanzleidemo anfragen",
    "href": "/accounting-firms#practice-demo",
    "tags": [
      "Mandantenbelege",
      "Zahlungsabgleich",
      "Fachliche Freigabe"
    ],
    "strengths": [
      {
        "title": "Fehlende Belege bündeln",
        "description": "Ordnen Sie jedem offenen Umsatz Datum, Betrag und Zahlungsempfänger zu. So kann der Mandant die fehlenden Rechnungen gesammelt nachreichen."
      },
      {
        "title": "Sammelzahlungen auflösen",
        "description": "Vergleichen Sie Bruttoumsätze, Erstattungen und Gebühren mit der Auszahlung. Halten Sie Differenzen zum Bankumsatz getrennt fest."
      },
      {
        "title": "Steuerfälle prüfen",
        "description": "Kennzeichnen Sie mögliche Fälle nach § 13b UStG. Ihre Kanzlei entscheidet über Kontierung, Steuerschlüssel und Freigabe."
      }
    ],
    "caveat": "Bitte nur Beispieldaten verwenden. Ein direkter DATEV-Import ist nicht bestätigt.",
    "partnerTitle": "199 € monatlich für zehn Mandate",
    "partnerBody": "Jedes weitere Mandat kostet 15 € im Monat. Das Anfrageformular ist auf Englisch."
  }
,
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

export function canonicalSolution(path: SolutionPath) {
  return path === 'partners' ? 'accounting-firms' : path === 'e-residency' ? 'e-residency-accounting' : path;
}

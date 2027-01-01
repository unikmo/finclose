export type SampleLine = { account: string; datev: string; debit: number; credit: number };
export type SampleRecord = {
  id: string;
  source: string;
  raw: string[];
  status: 'matched' | 'review';
  note: string;
  lines: SampleLine[];
};

// Synthetic sample values in integer euro cents. Not customer data and not an import file.
export const sampleRecords: SampleRecord[] = [
  {
    id: 'stripe',
    source: 'Stripe payout · 30 November',
    status: 'matched',
    raw: [
      'Invoice clearing €920.00',
      'Processor fee −€27.00',
      'Documented FX adjustment −€3.00',
      'Net bank payout +€890.00'
    ],
    note: 'Sample match of the Stripe settlement, fee and FX adjustment to the bank payout.',
    lines: [
      { account: 'Bank account', datev: 'Bank', debit: 89000, credit: 0 },
      { account: 'Payment processor fees', datev: 'Payment transaction fees', debit: 2700, credit: 0 },
      { account: 'FX difference', datev: 'Currency loss', debit: 300, credit: 0 },
      { account: 'Stripe clearing', datev: 'Payment processor clearing account', debit: 0, credit: 92000 }
    ]
  },
  {
    id: 'wise',
    source: 'Wise transfer · 28 November',
    status: 'review',
    raw: [
      'Supplier invoice €120.00',
      'Wise transfer −€120.00',
      'Counterparty VAT ID / reverse-charge treatment to confirm'
    ],
    note: 'Sample expense matched to the Wise transfer. VAT treatment is held for accountant review.',
    lines: [
      { account: 'Cloud hosting expense', datev: 'IT / hosting operating expense', debit: 12000, credit: 0 },
      { account: 'Bank account', datev: 'Bank', debit: 0, credit: 12000 }
    ]
  }
];

export const sampleStatus = { matched: 'Auto-Matched', review: 'Needs Review' } as const;

export function euro(cents: number) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(cents / 100);
}

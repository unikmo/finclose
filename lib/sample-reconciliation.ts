export type SampleLine = { account: string; datev: string; debit: number; credit: number };
export type SampleRecord = {
  id: string;
  source: string;
  raw: string[];
  status: 'matched' | 'review';
  note: string;
  lines: SampleLine[];
};

// Synthetic, illustrative values in integer euro cents. Not an accounting import file.
export const sampleRecords: SampleRecord[] = [
  {
    id: 'stripe', source: 'Stripe settlement · 30 November', status: 'matched',
    raw: ['Invoice clearing (EUR equivalent) €920.00', 'Processor fee −€27.00', 'Documented FX adjustment −€3.00', 'Net bank payout +€890.00'],
    note: 'Example assumes an exact match to the invoice and settlement report, including the documented fee and FX adjustment.',
    lines: [
      { account: 'Bank account', datev: 'Bank', debit: 89000, credit: 0 },
      { account: 'Payment processor fees', datev: 'Payment transaction fees', debit: 2700, credit: 0 },
      { account: 'FX difference', datev: 'Currency loss', debit: 300, credit: 0 },
      { account: 'Stripe clearing', datev: 'Payment processor clearing account', debit: 0, credit: 92000 }
    ]
  },
  {
    id: 'aws', source: 'AWS cross-border service invoice · 30 November', status: 'review',
    raw: ['Supplier invoice €120.00', 'Bank transfer −€120.00', 'Customer VAT ID / supplier treatment to confirm'],
    note: 'Illustrative net expense matched to bank. Reverse-charge applicability and VAT entries are withheld for accountant review.',
    lines: [
      { account: 'Cloud hosting expense', datev: 'IT / hosting operating expense', debit: 12000, credit: 0 },
      { account: 'Bank account', datev: 'Bank', debit: 0, credit: 12000 }
    ]
  }
];
export const sampleStatus = { matched: 'Auto-Matched', review: 'Needs Review (Reverse-Charge VAT)' } as const;

export function filterSamples(filter: 'all' | 'matched' | 'review') {
  return filter === 'all' ? sampleRecords : sampleRecords.filter(record => record.status === filter);
}
export function euro(cents: number) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(cents / 100);
}

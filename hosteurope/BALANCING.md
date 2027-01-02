# Private month-end acceptance

Use /prepare with the company ID, accounting period and a normalized UTF-8 statement using date,amount,currency,counterparty,description. Supply ISO dates, signed decimal amounts and explicit currency. Quoted fields, embedded delimiters, escaped quotes and quoted line breaks are supported. Use ISO dates and currency on every row. Supply a signed amount or debit and credit columns. Use decimal point or, with semicolon or tab separator, decimal comma. No thousands separators or implied currency. JPY and XAF use whole units. Other supported currencies use two digits. Inline fee columns remain draft-only. Preserve the original file outside the preview. Copy the IDs from Statement IDs and attach evidence in this CSV format.

```
type,link,currency,minor,closing,count,reference,date,numerator,denominator
statement,,CHF,10000,19700,1,bank-1,2026-10-31,,
sale,tx_example,CHF,10000,,,invoice-10,2026-10-02,,
fee,tx_example,CHF,-300,,,fee-10,2026-10-02,,
fx,CHF,USD,0,,,quote-id,2026-10-02,91,100
```

Replace example IDs. Add the FX line only when a matching USD statement row exists. The numerator over denominator expresses base minor units per source minor unit. Translate each signed component half away from zero and hold residuals. Legacy input covers one account per currency. For multiple accounts use account_id and statement_id columns on the statement, and append those two columns to the evidence header. Both must match each allocation and control. Use unique statement IDs per currency and account for the period. Use distinct IDs (letters, digits, dot, underscore or dash) and leave both ID fields empty on FX rates. A statement containing just the header can be verified only with a zero count and equal opening and closing in every control. Empty exports contain the header only. Each source line needs an allocation. For transfers use a unique shared prefix followed by :out and :in. Rounding is limited to an explicit one-unit adjustment per row with a source. Never infer statutory tax, nexus, payroll withholding or destination from bank data.

A separate approver loads the same company in /packs and examines the tax memo, local decision references, balances and split journal. References are operator assertions and require inspection of original supporting documents. Sign-off is bound to the exact input and computed result. Only approved_csv returns the signed-off generic journal. Other downloads remain drafts. Source rates are references checked 2027-01-02, not an effective-date schedule. Native ledger import, filing, payments and public intake are disabled.

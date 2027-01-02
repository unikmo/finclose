import type { ProposedEntry } from './review-pack';

export const markets = {
  "FR": {
    "name": "France",
    "rate": 20,
    "from": "2014-01-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Metropolitan mainland only. Check Corsica and overseas territory separately. CGI art. 278 version ends 2026-12-31.",
    "sources": [
      "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000026950057/2026-04-25"
    ]
  },
  "IT": {
    "name": "Italy",
    "rate": 22,
    "from": "2013-10-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Confirm ordinary IVA and invoice timing. Refer split payment and domestic reverse charges.",
    "sources": [
      "https://www.fiscooggi.it/portale/-/iva-ordinaria-dal-21-al-22-le-istruzioni-ora-come-allora"
    ]
  },
  "ES": {
    "name": "Spain",
    "rate": 21,
    "from": "2012-09-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Mainland and Balearic IVA only. Route Canary Islands, Ceuta and Melilla separately.",
    "sources": [
      "https://boe.es/buscar/act.php?id=BOE-A-1992-28740&lang=es&p=20260930&tn=1"
    ]
  },
  "NL": {
    "name": "Netherlands",
    "rate": 21,
    "from": "2012-10-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "European Netherlands only. Check KOR participation before charging VAT.",
    "sources": [
      "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/btw/tarieven_en_vrijstellingen/goederen_diensten_21_btw/",
      "https://zoek.officielebekendmakingen.nl/stb-2012-364.html"
    ]
  },
  "BE": {
    "name": "Belgium",
    "rate": 21,
    "from": "1996-01-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Confirm standard R03 treatment. Check reduced construction and renovation cases.",
    "sources": [
      "https://finances.belgium.be/en/enterprises/vat/vat-obligation/rates-and-calculation/vat-rates",
      "https://www.dekamer.be/doc/CCRA/html/52/ac263.html"
    ]
  },
  "AT": {
    "name": "Austria",
    "rate": 20,
    "from": "2026-07-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "UStG §10 version date. Refer special territorial and reduced-rate supplies.",
    "sources": [
      "https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&FassungVom=2026-10-17&Gesetzesnummer=10004873&Paragraf=10&ShowPrintPreview=True"
    ]
  },
  "IE": {
    "name": "Ireland",
    "rate": 23,
    "from": "2021-03-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Confirm Republic of Ireland supply location. Check temporary sector rates and Northern Ireland.",
    "sources": [
      "https://www.revenue.ie/en/vat/vat-rates/historical-vat-rates/index.aspx"
    ]
  },
  "PL": {
    "name": "Poland",
    "rate": 23,
    "from": "2011-01-01",
    "through": "2026-12-31",
    "currency": "PLN",
    "note": "Confirm applicable classification, split payment and invoice currency.",
    "sources": [
      "https://podatki.gov.pl/podatki-firmowe/vat/stawki-i-limity?altTemplate=ArticlePdf&download=True"
    ]
  },
  "SE": {
    "name": "Sweden",
    "rate": 25,
    "from": "2023-07-01",
    "through": "2026-12-31",
    "currency": "SEK",
    "note": "VAT Act 2023:200 version date. Refer food, publishing and transport.",
    "sources": [
      "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/mervardesskattelag-2023200_sfs-2023-200/"
    ]
  },
  "DK": {
    "name": "Denmark",
    "rate": 25,
    "from": "1992-01-01",
    "through": "2026-12-31",
    "currency": "DKK",
    "note": "Confirm Danish VAT territory. Greenland and Faroe Islands require separate analysis.",
    "sources": [
      "https://skat.dk/en-us/businesses/vat/get-started-on-vat",
      "https://www.retsinformation.dk/eli/lta/1992/140"
    ]
  },
  "PT": {
    "name": "Portugal",
    "rate": 23,
    "from": "2011-01-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Mainland only. Refer Madeira and Azores before applying a rate.",
    "sources": [
      "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/iva18.aspx",
      "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/ra/Pages/iva18ra_202008.aspx"
    ]
  },
  "FI": {
    "name": "Finland",
    "rate": 25.5,
    "from": "2024-09-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Check delivery and advance-payment dates and the Åland tax boundary.",
    "sources": [
      "https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/vat/rates-of-vat/the-changes-to-VAT-rates/"
    ]
  },
  "LV": {
    "name": "Latvia",
    "rate": 21,
    "from": "2012-07-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Confirm standard PVN treatment. Check special domestic reverse charges.",
    "sources": [
      "https://www.vid.gov.lv/lv/pievienotas-vertibas-nodokla-likmes",
      "https://www.saeima.lv/lv/aktualitates/19734-saeima-samazina-pievienotas-vertibas-nodokla-un-iedzivotaju-ienakuma-nodokla-likmes/"
    ]
  },
  "LT": {
    "name": "Lithuania",
    "rate": 21,
    "from": "2009-09-01",
    "through": "2026-12-31",
    "currency": "EUR",
    "note": "Confirm PVM classification and reduced-rate effective dates.",
    "sources": [
      "https://www.vmi.lt/evmi/pridetines-vertes-mokestis2?inheritRedirect=true",
      "https://e-seimas.lrs.lt/rs/legalact/TAD/TAIS.365977/"
    ]
  }
} as const;

// This is a review window, not a forecast or a claim that VAT started on this date.
// Amounts are gross cash movements in the original currency. Never book tax from a bank line.
export type Market = keyof typeof markets;
export function marketFor(code: string) {
  return Object.prototype.hasOwnProperty.call(markets,code) ? markets[code as Market] : undefined;
}
const accounts: Record<string,string> = {
  REVENUE:'Sales clearing', REVENUE_PAYOUT:'Processor clearing', SOFTWARE:'Software',
  CLOUD:'Hosting', ADVERTISING:'Advertising', BANK_FEES:'Bank fees', TELECOM:'Telecom',
  TRAVEL:'Travel', MEALS:'Meals', RENT:'Rent', PROFESSIONAL_FEES:'Professional services',
  OFFICE_SUPPLIES:'Office supplies', INSURANCE:'Insurance', PAYROLL:'Payroll clearing',
  TAXES_AND_DUTIES:'Tax clearing', DIVIDENDS:'Distribution clearing', OWNER_FUNDING:'Owner clearing',
  LOAN:'Loan clearing', TRANSFER:'Transfer clearing'
};
function cell(value: string | number) {
  const text = String(value);
  const prefix = /^[\s\u0000-\u001f\ufeff]*[=+\-@＝＋－＠]/u.test(text) ? "'" : '';
  return '"' + prefix + text.replace(/"/g,'""') + '"';
}
export function reviewJournal(code: string, entries: ProposedEntry[], registered: boolean) {
  const p = marketFor(code);
  if (!p) throw new Error('Unknown EU review profile');
  const rows = entries.map(e=>{
    const payment = e.category_code === 'PAYROLL';
    const transfer = ['TRANSFER','OWNER_FUNDING','LOAN','REVENUE_PAYOUT','TAXES_AND_DUTIES','DIVIDENDS'].includes(e.category_code);
    const flags = ['REVIEW_ACCOUNT_MAPPING'];
    const inWindow = e.date >= p.from && e.date <= p.through;
    if (!inWindow) flags.push('OUTSIDE_VERIFIED_WINDOW');
    if (payment) flags.push('MATCH_PAYROLL_PROVIDER_REPORT');
    else if (transfer) flags.push('MATCH_CLEARING_EVIDENCE');
    else {
      if (!registered) flags.push('CHECK_REGISTRATION');
      flags.push('CONFIRM_SUPPLY_DATE_AND_TERRITORY','CHECK_EXEMPTION_OR_REDUCED_RATE');
      if (e.vat_treatment.includes('REVERSE_CHARGE') || e.currency!==p.currency)
        flags.push('CHECK_PLACE_OF_SUPPLY_VAT_IDS_AND_REVERSE_CHARGE');
      if (!e.document_ids.length) flags.push('MISSING_RECEIPT_OR_INVOICE');
    }
    const fx = e.currency!==p.currency;
    if (fx) flags.push('REQUIRE_DATED_FX_EVIDENCE');
    const other = accounts[e.category_code] || 'Suspense';
    const eligible = inWindow && registered && !payment && !transfer && !fx &&
      ['INPUT_VAT_DOMESTIC','OUTPUT_VAT_DOMESTIC'].includes(e.vat_treatment);
    return {id:e.transaction_id,date:e.date,currency:e.currency,minor:Math.abs(e.amount_cents),
      debit:e.amount_cents<0?other:'Bank',credit:e.amount_cents<0?'Bank':other,
      reference_percent:eligible?p.rate:null,flags};
  });
  const header = 'country,transaction,date,currency,gross_minor,debit_label,credit_label,standard_reference_percent,review_flags,source';
  const csv = [header,...rows.map(r=>[code,r.id,r.date,r.currency,r.minor,r.debit,r.credit,
    r.reference_percent??'',r.flags.join('|'),p.sources[0]].map(cell).join(','))].join('\r\n');
  return {rows,csv};
}

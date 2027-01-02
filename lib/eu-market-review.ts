import type { ProposedEntry } from './review-pack';

export const markets = {
  "FR": {
    "name": "France",
    "rate": 20,
    "from": "2014-01-01",
    "currency": "EUR",
    "note": "Mainland only. CGI art. 278 through 2026, then CIBS L213-151. Check Corsica and overseas territories separately.",
    "sources": [
      "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054526012/2027-01-01",
      "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000026950057/2026-04-25"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": "2027-01-01"
  },
  "IT": {
    "name": "Italy",
    "rate": 22,
    "from": "2013-10-01",
    "currency": "EUR",
    "note": "Confirm ordinary IVA and invoice timing. Refer split payment and domestic reverse charges.",
    "sources": [
      "https://agenziaentrate.gov.it/portale/web/english/general-vat-rules-and-rates",
      "https://www.fiscooggi.it/portale/-/iva-ordinaria-dal-21-al-22-le-istruzioni-ora-come-allora"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "ES": {
    "name": "Spain",
    "rate": 21,
    "from": "2012-09-01",
    "currency": "EUR",
    "note": "Mainland and Balearic IVA only. Route Canary Islands, Ceuta and Melilla separately.",
    "sources": [
      "https://sede.agenciatributaria.gob.es/Sede/iva/calculo-iva-repercutido-clientes/tipos-impositivos-iva.html",
      "https://boe.es/buscar/act.php?id=BOE-A-1992-28740&lang=es&p=20260930&tn=1"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "NL": {
    "name": "Netherlands",
    "rate": 21,
    "from": "2012-10-01",
    "currency": "EUR",
    "note": "European Netherlands only. Check KOR participation before charging VAT.",
    "sources": [
      "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/btw/btw_berekenen_aan_uw_klanten/btw_berekenen/btw_tarief/",
      "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/btw/tarieven_en_vrijstellingen/goederen_diensten_21_btw/",
      "https://zoek.officielebekendmakingen.nl/stb-2012-364.html"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "BE": {
    "name": "Belgium",
    "rate": 21,
    "from": "1996-01-01",
    "currency": "EUR",
    "note": "Confirm standard R03 treatment. Check reduced construction and renovation cases.",
    "sources": [
      "https://finances.belgium.be/en/node/11953",
      "https://finances.belgium.be/en/enterprises/vat/vat-obligation/rates-and-calculation/vat-rates",
      "https://www.dekamer.be/doc/CCRA/html/52/ac263.html"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "AT": {
    "name": "Austria",
    "rate": 20,
    "from": "2026-07-01",
    "currency": "EUR",
    "note": "UStG §10 version date. Refer special territorial and reduced-rate supplies.",
    "sources": [
      "https://www.usp.gv.at/themen/steuern-finanzen/umsatzsteuer-ueberblick/steuersaetze-und-steuerbefreiungen-der-umsatzsteuer.html",
      "https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&FassungVom=2026-10-17&Gesetzesnummer=10004873&Paragraf=10&ShowPrintPreview=True"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "IE": {
    "name": "Ireland",
    "rate": 23,
    "from": "2021-03-01",
    "currency": "EUR",
    "note": "Confirm Republic of Ireland supply location. Check temporary sector rates and Northern Ireland.",
    "sources": [
      "https://www.revenue.ie/en/vat/vat-rates/search-vat-rates/current-vat-rates.aspx",
      "https://www.revenue.ie/en/vat/vat-rates/historical-vat-rates/index.aspx"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "PL": {
    "name": "Poland",
    "rate": 23,
    "from": "2011-01-01",
    "currency": "PLN",
    "note": "Confirm applicable classification, split payment and invoice currency.",
    "sources": [
      "https://podatki.gov.pl/en/value-added-tax/general-vat-rules-and-rates",
      "https://podatki.gov.pl/podatki-firmowe/vat/stawki-i-limity?altTemplate=ArticlePdf&download=True"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "SE": {
    "name": "Sweden",
    "rate": 25,
    "from": "2023-07-01",
    "currency": "SEK",
    "note": "VAT Act 2023:200 version date. Refer food, publishing and transport. Check new treatment of certain control and parking fees from April 2027.",
    "sources": [
      "https://www.skatteverket.se/foretag/moms/momssatser.4.58d555751259e4d66168000409.html",
      "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/mervardesskattelag-2023200_sfs-2023-200/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "DK": {
    "name": "Denmark",
    "rate": 25,
    "from": "1992-01-01",
    "currency": "DKK",
    "note": "Confirm Danish VAT territory. Greenland and Faroe Islands require separate analysis.",
    "sources": [
      "https://skat.dk/erhverv/moms/i-gang-med-moms",
      "https://skat.dk/en-us/businesses/vat/get-started-on-vat",
      "https://www.retsinformation.dk/eli/lta/1992/140"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "PT": {
    "name": "Portugal",
    "rate": 23,
    "from": "2011-01-01",
    "currency": "EUR",
    "note": "Mainland only. Refer Madeira and Azores before applying a rate.",
    "sources": [
      "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/pages/iva18.aspx",
      "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/iva18.aspx",
      "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/ra/Pages/iva18ra_202008.aspx"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "FI": {
    "name": "Finland",
    "rate": 25.5,
    "from": "2024-09-01",
    "currency": "EUR",
    "note": "Check delivery and advance-payment dates and the Åland tax boundary.",
    "sources": [
      "https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/vat/rates-of-vat/",
      "https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/vat/rates-of-vat/the-changes-to-VAT-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "LV": {
    "name": "Latvia",
    "rate": 21,
    "from": "2012-07-01",
    "currency": "EUR",
    "note": "Confirm standard PVN treatment. Check special domestic reverse charges.",
    "sources": [
      "https://www.vid.gov.lv/en/value-added-tax",
      "https://www.vid.gov.lv/lv/pievienotas-vertibas-nodokla-likmes",
      "https://www.saeima.lv/lv/aktualitates/19734-saeima-samazina-pievienotas-vertibas-nodokla-un-iedzivotaju-ienakuma-nodokla-likmes/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "LT": {
    "name": "Lithuania",
    "rate": 21,
    "from": "2009-09-01",
    "currency": "EUR",
    "note": "Confirm PVM classification and reduced-rate effective dates.",
    "sources": [
      "https://finmin.lrv.lt/en/competence-areas/taxation/main-taxes/value-added-tax/",
      "https://www.vmi.lt/evmi/pridetines-vertes-mokestis2?inheritRedirect=true",
      "https://e-seimas.lrs.lt/rs/legalact/TAD/TAIS.365977/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "BG": {
    "name": "Bulgaria",
    "rate": 20,
    "currency": "EUR",
    "note": "Check euro transition and prior BGN credit notes.",
    "from": "2026-07-13",
    "sources": [
      "https://nra.bg/wps/portal/nra/taxes/dds-v-balgariya/dds-bulgaria/",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/",
      "https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr260101~c830245e42.en.html"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "HR": {
    "name": "Croatia",
    "rate": 25,
    "currency": "EUR",
    "note": "Check reduced tourism and accommodation categories. Review temporary energy relief through March 2027 separately.",
    "from": "2026-07-13",
    "sources": [
      "https://investcroatia.gov.hr/porezni-sustav/",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "CY": {
    "name": "Cyprus",
    "rate": 19,
    "currency": "EUR",
    "note": "Confirm VAT territory and property treatment. Current reference corroborated by Customs for imports. Confirm domestic and service treatment.",
    "from": "2026-07-13",
    "sources": [
      "https://www.mof.gov.cy/mof/customs/customs.nsf/All/A6D69566FE652E09C2258663002B4176",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "CZ": {
    "name": "Czechia",
    "rate": 21,
    "currency": "CZK",
    "note": "Confirm domestic reverse charge and tax point.",
    "from": "2026-07-13",
    "sources": [
      "https://portal.gov.cz/en/informace/general-rules-and-vat-rates-INF-205",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "GR": {
    "name": "Greece",
    "rate": 24,
    "currency": "EUR",
    "note": "Check island relief and Greek EL VAT identifiers.",
    "from": "2026-07-13",
    "sources": [
      "https://www.aade.gr/en/services-information/useful-guides/commencement-business-activity/basic-vat-rates",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "HU": {
    "name": "Hungary",
    "rate": 27,
    "currency": "HUF",
    "note": "Check invoice conversion and domestic reverse charge. Act CXXVII §82(1), January 2027 consolidation.",
    "from": "2026-07-13",
    "sources": [
      "https://njt.jog.gov.hu/jogszabaly/2007-127-00-00",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": "2027-01-01"
  },
  "LU": {
    "name": "Luxembourg",
    "rate": 17,
    "currency": "EUR",
    "note": "Exclude intermediate and super-reduced categories.",
    "from": "2026-07-13",
    "sources": [
      "https://pfi.public.lu/fr/citoyen/tva/taux-tva.html",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "MT": {
    "name": "Malta",
    "rate": 18,
    "currency": "EUR",
    "note": "Verify registration regime and special categories.",
    "from": "2026-07-13",
    "sources": [
      "https://mtca.gov.mt/business-tax/vat1/vat-compliance/vat-rates",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "RO": {
    "name": "Romania",
    "rate": 21,
    "currency": "RON",
    "note": "Check transition invoices and cash accounting.",
    "from": "2026-07-13",
    "sources": [
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": null,
    "historicalThrough": "2026-12-31",
    "versionFrom": null
  },
  "SK": {
    "name": "Slovakia",
    "rate": 23,
    "currency": "EUR",
    "note": "Check classification against national reduced-rate schedules.",
    "from": "2026-07-13",
    "sources": [
      "https://nove.slovensko.sk/en/life-events/finance/value-added-tax",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/",
      "https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-pridanej-hodnoty/sadzby-dane/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "SI": {
    "name": "Slovenia",
    "rate": 22,
    "currency": "EUR",
    "note": "Check reduced rates and property treatment.",
    "from": "2026-07-13",
    "sources": [
      "https://www.fu.gov.si/en/taxes_and_other_duties/areas_of_work/value_added_tax_vat/",
      "https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "CM": {
    "name": "Cameroon",
    "rate": 19.25,
    "currency": "XAF",
    "note": "Combined 17.5% plus municipal surcharge of 10% of VAT. Verify withholding and whole francs.",
    "from": "2026-01-01",
    "sources": [
      "https://www.impots.cm/sites/default/files/documents/ok%20DEPLIANT%20TVA%20et%20DA.pdf#page=2"
    ],
    "verifiedOn": null,
    "historicalThrough": "2026-12-31",
    "versionFrom": null
  },
  "TZ": {
    "name": "Tanzania",
    "rate": 18,
    "currency": "TZS",
    "note": "Mainland only. Check withholding and potential 16% electronic payments to unregistered buyers. Exclude Zanzibar.",
    "from": "2026-01-01",
    "sources": [
      "https://www.tumemadini.go.tz/media/uploads/publications/2025/07/02/THE_FINANCE_ACT_2025.pdf#page=64"
    ],
    "verifiedOn": null,
    "historicalThrough": "2026-12-31",
    "versionFrom": null
  },
  "ZA": {
    "name": "South Africa",
    "rate": 15,
    "currency": "ZAR",
    "note": "Check vendor registration, zero-rated supplies and imported services.",
    "from": "2026-02-25",
    "sources": [
      "https://www.sars.gov.za/types-of-tax/value-added-tax/",
      "https://www.sars.gov.za/tax-rates/other-taxes/"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  },
  "MU": {
    "name": "Mauritius",
    "rate": 15,
    "currency": "MUR",
    "note": "Check registration, zero-rating and imported services.",
    "from": "2026-01-01",
    "sources": [
      "https://mra.mu/index.php/taxes-duties/overview-of-taxes"
    ],
    "verifiedOn": "2027-01-02",
    "historicalThrough": null,
    "versionFrom": null
  }
} as const;

// This is a review window, not a forecast or a claim that VAT started on this date.
// Amounts are gross cash movements in the original currency. Never book tax from a bank line.
export type Market = keyof typeof markets;
export function marketFor(code: string) {
  return Object.prototype.hasOwnProperty.call(markets,code) ? markets[code as Market] : undefined;
}
// A check date is not a statutory sunset. Later evidence is reference-only.
export function rateEvidence(code:string,date:string,today=new Date().toISOString().slice(0,10)) {
  const p=marketFor(code);
  const valid=(d:string)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
  if(!p||!valid(date)||!valid(today)||date>today||date<p.from) return 'OUT_OF_SCOPE';
  if(p.historicalThrough) return date<=p.historicalThrough?'HISTORICAL':'MANUAL_ONLY';
  if(!p.verifiedOn) return 'MANUAL_ONLY';
  if(date<=p.verifiedOn) return 'CHECKED';
  return Date.parse(today)-Date.parse(p.verifiedOn)<=30*86400000?'CONFIRM_CURRENT_LAW':'REFRESH_REQUIRED';
}
export function referenceSource(code:string,date:string) {
  const p=marketFor(code);
  if(!p) throw new Error('Unknown market');
  return p.versionFrom&&date<p.versionFrom?p.sources[1]:p.sources[0];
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
  if (!p) throw new Error('Unknown market review profile');
  const rows = entries.map(e=>{
    const payment = e.category_code === 'PAYROLL';
    const transfer = ['TRANSFER','OWNER_FUNDING','LOAN','REVENUE_PAYOUT','TAXES_AND_DUTIES','DIVIDENDS'].includes(e.category_code);
    const flags = ['REVIEW_ACCOUNT_MAPPING'];
    if (code==='TZ') flags.push('VERIFY_MAINLAND_PAYMENT_METHOD_AND_WITHHOLDING');
    if (code==='CM') flags.push('CHECK_MUNICIPAL_SURCHARGE_AND_WITHHOLDING');
    if (code==='ZA'||code==='MU') flags.push('CHECK_IMPORTED_SERVICES_AND_ZERO_RATING');
    const state=rateEvidence(code,e.date);
    if(state!=='CHECKED'&&state!=='HISTORICAL') flags.push(state);
    const inWindow = ['CHECKED','HISTORICAL','CONFIRM_CURRENT_LAW'].includes(state);
    if (!inWindow) flags.push('OUTSIDE_VERIFIED_WINDOW');
    if (payment) flags.push('MATCH_PAYROLL_PROVIDER_REPORT');
    else if (transfer) flags.push('MATCH_CLEARING_EVIDENCE');
    else {
      flags.push('CHECK_CROSS_BORDER_STATUS');
      if (!registered) flags.push('CHECK_REGISTRATION');
      flags.push('CONFIRM_SUPPLY_DATE_AND_TERRITORY','CHECK_EXEMPTION_OR_REDUCED_RATE');
      if (e.vat_treatment.includes('REVERSE_CHARGE') || e.currency!==p.currency)
        flags.push('CHECK_PLACE_OF_SUPPLY_VAT_IDS_AND_REVERSE_CHARGE');
      if (!e.document_ids.length) flags.push('MISSING_RECEIPT_OR_INVOICE');
    }
    const fx = e.currency!==p.currency;
    if (fx) flags.push('REQUIRE_DATED_FX_EVIDENCE');
    const other = accounts[e.category_code] || 'Suspense';
    const eligible = code!=="TZ" && inWindow && registered && !payment && !transfer && !fx &&
      ['INPUT_VAT_DOMESTIC','OUTPUT_VAT_DOMESTIC'].includes(e.vat_treatment);
    return {id:e.transaction_id,date:e.date,currency:e.currency,minor:Math.abs(e.amount_cents)/(e.currency==="XAF"?100:1),
      debit:e.amount_cents<0?other:'Bank',credit:e.amount_cents<0?'Bank':other,
      reference_percent:eligible?p.rate:null,flags};
  });
  const header = 'country,transaction,date,currency,gross_minor,debit_label,credit_label,standard_reference_percent,review_flags,source';
  const csv = [header,...rows.map(r=>[code,r.id,r.date,r.currency,r.minor,r.debit,r.credit,
    r.reference_percent??'',r.flags.join('|'),referenceSource(code,r.date)].map(cell).join(','))].join('\r\n');
  return {rows,csv};
}

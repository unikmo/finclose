import {rateEvidence,marketFor, markets, type Market} from './eu-market-review';
// National profiles are bounded standard-rate references. Special treatments require review.
export type JurisdictionCode = Market | 'EE' | 'LV' | 'LT' | 'FI' | 'DE' | 'GB' | 'US' | 'CH' | 'GE' | 'GENERIC';

export type Jurisdiction = {
  code: JurisdictionCode;
  name: string;
  has_vat: boolean;
  vat_status: 'STANDARD_RATE_CONFIRMED' | 'UNVERIFIED' | 'NOT_APPLICABLE';
  standard_rates: { from: string; rate: number }[]; // ascending by date; before the first entry there is no rate
  allowed_rates: number[]; // what a reviewer may choose
  authority: string;
  note: string;
};

const unverified = 'Rates are unverified: not checked against the tax authority\'s own site. Confirm before use.';

export const JURISDICTIONS: Record<JurisdictionCode, Jurisdiction> = {
  ...Object.fromEntries((Object.keys(markets) as Market[]).filter(code=>!['FI','LV','LT'].includes(code)).map(code=>{
    const profile = markets[code];
    return [code,{code, name:profile.name,has_vat:true,vat_status:'STANDARD_RATE_CONFIRMED',
      standard_rates:[{from:profile.from,rate:profile.rate}],allowed_rates:[profile.rate,0],
      authority:profile.sources[0],note:profile.note}];
  })) as Record<Exclude<Market,'FI'|'LV'|'LT'>, Jurisdiction>,
  EE: {
    code: 'EE', name: 'Estonia', has_vat: true, vat_status: 'STANDARD_RATE_CONFIRMED',
    standard_rates: [{ from: '2024-01-01', rate: 22 }, { from: '2025-07-01', rate: 24 }],
    allowed_rates: [24, 22, 13, 9, 0], authority: 'Tax and Customs Board (EMTA)',
    note: 'The standard rate matches EMTA\'s wording. The scope of the reduced rates (13%, 9%) is unconfirmed, so the engine never picks one itself.'
  },
  LV: {
    code: 'LV', name: 'Latvia', has_vat: true, vat_status: 'STANDARD_RATE_CONFIRMED',
    standard_rates: [{ from: '2012-07-01', rate: 21 }], allowed_rates: [21, 12, 5, 0], authority: 'State Revenue Service (VID)', note: 'Only the standard rate is sourced. Check any special treatment.'
  },
  LT: {
    code: 'LT', name: 'Lithuania', has_vat: true, vat_status: 'STANDARD_RATE_CONFIRMED',
    standard_rates: [{ from: '2009-09-01', rate: 21 }], allowed_rates: [21, 9, 5, 0], authority: 'State Tax Inspectorate (VMI)', note: 'Only the standard rate is sourced. Check any special treatment.'
  },
  FI: {
    code: 'FI', name: 'Finland', has_vat: true, vat_status: 'STANDARD_RATE_CONFIRMED',
    standard_rates: [{ from: '2013-01-01', rate: 24 }, { from: '2024-09-01', rate: 25.5 }], allowed_rates: [25.5, 24, 14, 10, 0], authority: 'Finnish Tax Administration (Vero)', note: 'Only the standard rate is sourced. Check any special treatment.'
  },
  DE: {
    code: 'DE', name: 'Germany', has_vat: true, vat_status: 'UNVERIFIED',
    standard_rates: [{ from: '2007-01-01', rate: 19 }, { from: '2020-07-01', rate: 16 }, { from: '2021-01-01', rate: 19 }], allowed_rates: [19, 16, 7, 5, 0], authority: 'Federal Central Tax Office / state tax offices', note: unverified
  },
  CH:{code:'CH',name:'Switzerland',has_vat:true,vat_status:'STANDARD_RATE_CONFIRMED',
    standard_rates:[{from:'2024-01-01',rate:8.1}],allowed_rates:[8.1,2.6,3.8,0],authority:'Swiss Federal Tax Administration',
    note:'Check place of supply, liability, accommodation and reduced goods.'},
  GE:{code:'GE',name:'Georgia',has_vat:true,vat_status:'STANDARD_RATE_CONFIRMED',
    standard_rates:[{from:'2021-01-01',rate:18}],allowed_rates:[18,0],authority:'Revenue Service of Georgia',
    note:'Confirm registration, small business regime, reverse charge and exemption.'},
  GB: {
    code: 'GB', name: 'United Kingdom', has_vat: true, vat_status: 'STANDARD_RATE_CONFIRMED',
    standard_rates: [{ from: '2011-01-04', rate: 20 }], allowed_rates: [20, 5, 0], authority: 'HM Revenue & Customs (HMRC)', note: 'Check NI goods, reverse charge, exemptions and reduced rates.'
  },
  US: {
    code: 'US', name: 'United States', has_vat: false, vat_status: 'NOT_APPLICABLE',
    standard_rates: [], allowed_rates: [], authority: 'State revenue departments',
    note: 'The United States has no VAT. State and local sales tax depends on where the company has a presence and what it sells, and is not handled here.'
  },
  GENERIC: {
    code: 'GENERIC', name: 'Other country', has_vat: true, vat_status: 'UNVERIFIED',
    standard_rates: [], allowed_rates: [], authority: 'your local tax authority', note: 'No tax rates are applied. An accountant sets any VAT.'
  }
};

export function normaliseJurisdiction(input: unknown): JurisdictionCode {
  const code = String(input ?? '').trim().toUpperCase();
  const alias = code === 'UK' ? 'GB' : code === 'EL' ? 'GR' : code;
  return Object.hasOwn(JURISDICTIONS,alias) ? (alias as JurisdictionCode) : 'GENERIC';
}

export function isKnownJurisdiction(input: unknown): boolean {
  const code = String(input ?? '').trim().toUpperCase();
  return Object.hasOwn(JURISDICTIONS,code === 'UK' ? 'GB' : code === 'EL' ? 'GR' : code);
}

export function standardVatRate(code: JurisdictionCode, isoDate: string): number | null {
  if(['GB','CH','GE'].includes(code)&&(!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)||!Number.isFinite(Date.parse(isoDate))||new Date(isoDate).toISOString().slice(0,10)!==isoDate||isoDate>'2027-01-02'))return null;
  const profile = marketFor(code);
  // Preserve the pre-September 2024 Finnish schedule separately from the 25.5% profile.
  if(code==='FI' && isoDate>='2013-01-01' && isoDate<'2024-09-01' &&
    /^\d{4}-\d{2}-\d{2}$/.test(isoDate) && Number.isFinite(Date.parse(isoDate)) &&
    new Date(isoDate).toISOString().slice(0,10)===isoDate) return JURISDICTIONS.FI.standard_rates[0].rate;
  if (profile && !['CHECKED','HISTORICAL'].includes(rateEvidence(code,isoDate))) return null;
  let rate: number | null = null;
  for (const step of JURISDICTIONS[code].standard_rates) if (isoDate >= step.from) rate = step.rate;
  return rate;
}

export function listJurisdictions(): { code: JurisdictionCode; name: string; has_vat: boolean; vat_status: Jurisdiction['vat_status'] }[] {
  return Object.values(JURISDICTIONS).map(j => ({ code: j.code, name: j.name, has_vat: j.has_vat, vat_status: j.vat_status }));
}

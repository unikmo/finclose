// Official reference snapshots, not a destination-rate table. Null means no general statewide sales tax.
export const states:Record<string,{name:string;rate:number|null;url:string}> = {
  "AL": {
    "name": "Alabama",
    "rate": 4,
    "url": "https://www.revenue.alabama.gov/sales-use/state-sales-use-tax-rates/"
  },
  "AK": {
    "name": "Alaska",
    "rate": null,
    "url": "https://www.commerce.alaska.gov/web/dcra/OfficeoftheStateAssessor/AlaskaSalesTaxInformation.aspx"
  },
  "AZ": {
    "name": "Arizona",
    "rate": 5.6,
    "url": "https://azdor.gov/sites/default/files/document/TPT_RATETABLE_01012027.pdf#page=1"
  },
  "AR": {
    "name": "Arkansas",
    "rate": 6.5,
    "url": "https://www.dfa.arkansas.gov/wp-content/uploads/2025_AR1000F_and_AR1000NR_Instructions.pdf#page=18"
  },
  "CA": {
    "name": "California",
    "rate": 7.25,
    "url": "https://cdtfa.ca.gov/taxes-and-fees/sut-rates-description.htm"
  },
  "CO": {
    "name": "Colorado",
    "rate": 2.9,
    "url": "https://tax.colorado.gov/sales-tax-guide"
  },
  "CT": {
    "name": "Connecticut",
    "rate": 6.35,
    "url": "https://portal.ct.gov/drs/sales-tax/tax-information"
  },
  "DE": {
    "name": "Delaware",
    "rate": null,
    "url": "https://revenue.delaware.gov/business-tax-forms/doing-business-in-delaware/step-4-gross-receipts-taxes/"
  },
  "DC": {
    "name": "District of Columbia",
    "rate": 6,
    "url": "https://otr.cfo.dc.gov/alert/otr-alert-0"
  },
  "FL": {
    "name": "Florida",
    "rate": 6,
    "url": "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx"
  },
  "GA": {
    "name": "Georgia",
    "rate": 4,
    "url": "https://dor.georgia.gov/taxes/business-taxes/sales-use-tax/tax-rates"
  },
  "HI": {
    "name": "Hawaii",
    "rate": 4,
    "url": "https://tax.hawaii.gov/get/FAQ/"
  },
  "ID": {
    "name": "Idaho",
    "rate": 6,
    "url": "https://tax.idaho.gov/taxes/sales-use/online-guide/"
  },
  "IL": {
    "name": "Illinois",
    "rate": 6.25,
    "url": "https://tax.illinois.gov/questionsandanswers/answer.139.html"
  },
  "IN": {
    "name": "Indiana",
    "rate": 7,
    "url": "https://www.in.gov/dor/about/news-publications/our-team/tax-types/"
  },
  "IA": {
    "name": "Iowa",
    "rate": 6,
    "url": "https://revenue.iowa.gov/taxes/tax-guidance/general/iowa-taxfee-descriptions-and-rates"
  },
  "KS": {
    "name": "Kansas",
    "rate": 6.5,
    "url": "https://www.ksrevenue.gov/pdf/pub1530.pdf#page=9"
  },
  "KY": {
    "name": "Kentucky",
    "rate": 6,
    "url": "https://revenue.ky.gov/Business/Sales-Use-Tax/Pages/default.aspx"
  },
  "LA": {
    "name": "Louisiana",
    "rate": 5,
    "url": "https://revenue.louisiana.gov/tax-education-and-faqs/faqs/sales-tax/what-is-the-sales-tax-rate-in-louisiana/"
  },
  "ME": {
    "name": "Maine",
    "rate": 5.5,
    "url": "https://www.maine.gov/revenue/taxes/sales-use-service-provider-tax/rates-due-dates"
  },
  "MD": {
    "name": "Maryland",
    "rate": 6,
    "url": "https://services.marylandcomptroller.gov/taxes/en/sales-and-use-tax?id=kb_article_view&sysparm_article=KB0010107"
  },
  "MA": {
    "name": "Massachusetts",
    "rate": 6.25,
    "url": "https://www.mass.gov/guides/sales-and-use-tax"
  },
  "MI": {
    "name": "Michigan",
    "rate": 6,
    "url": "https://www.michigan.gov/en/taxes/business-taxes/sales-use-tax"
  },
  "MN": {
    "name": "Minnesota",
    "rate": 6.875,
    "url": "https://www.revenue.state.mn.us/guide/taxes-and-rates"
  },
  "MS": {
    "name": "Mississippi",
    "rate": 7,
    "url": "https://www.dor.ms.gov/business/sales-use-tax/sales-tax-rates"
  },
  "MO": {
    "name": "Missouri",
    "rate": 4.225,
    "url": "https://dor.mo.gov/taxation/business/tax-types/sales-use/"
  },
  "MT": {
    "name": "Montana",
    "rate": null,
    "url": "https://revenue.mt.gov/taxes/general-sales-tax"
  },
  "NE": {
    "name": "Nebraska",
    "rate": 5.5,
    "url": "https://revenue.nebraska.gov/businesses/nebraska-sales-and-use-tax"
  },
  "NV": {
    "name": "Nevada",
    "rate": 6.85,
    "url": "https://tax.nv.gov/tax-types/sales-tax-use-tax/"
  },
  "NH": {
    "name": "New Hampshire",
    "rate": null,
    "url": "https://www.revenue.nh.gov/faq/does-new-hampshire-have-sales-tax"
  },
  "NJ": {
    "name": "New Jersey",
    "rate": 6.625,
    "url": "https://www.nj.gov/treasury/taxation/businesses/salestax/faq.shtml"
  },
  "NM": {
    "name": "New Mexico",
    "rate": 4.875,
    "url": "https://www.tax.newmexico.gov/wp-content/uploads/2023/06/July-1-tax-changes.pdf#page=1"
  },
  "NY": {
    "name": "New York",
    "rate": 4,
    "url": "https://www.tax.ny.gov/bus/st/rates.htm"
  },
  "NC": {
    "name": "North Carolina",
    "rate": 4.75,
    "url": "https://www.ncdor.gov/taxes-forms/sales-and-use-tax/sales-and-use-tax-rates/current-sales-and-use-tax-rates"
  },
  "ND": {
    "name": "North Dakota",
    "rate": 5,
    "url": "https://www.tax.nd.gov/sales-and-use-tax"
  },
  "OH": {
    "name": "Ohio",
    "rate": 5.75,
    "url": "https://tax.ohio.gov/business/ohio-business-taxes/sales-and-use/Sales-Use-Tax/"
  },
  "OK": {
    "name": "Oklahoma",
    "rate": 4.5,
    "url": "https://oklahoma.gov/tax/businesses/sales-use-tax.html"
  },
  "OR": {
    "name": "Oregon",
    "rate": null,
    "url": "https://sos.oregon.gov/blue-book/explore/Pages/economy-revenue.aspx"
  },
  "PA": {
    "name": "Pennsylvania",
    "rate": 6,
    "url": "https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/sales-use-and-hotel-occupancy-tax/use-tax"
  },
  "RI": {
    "name": "Rhode Island",
    "rate": 7,
    "url": "https://tax.ri.gov/tax-sections/sales-excise-taxes/sales-use-tax"
  },
  "SC": {
    "name": "South Carolina",
    "rate": 6,
    "url": "https://www.dor.sc.gov/sales-use-tax-index/sales-tax"
  },
  "SD": {
    "name": "South Dakota",
    "rate": 4.2,
    "url": "https://dor.sd.gov/individuals/taxes/sales-use-tax/"
  },
  "TN": {
    "name": "Tennessee",
    "rate": 7,
    "url": "https://revenue.support.tn.gov/hc/en-us/articles/360058139672-SUT-13-Sales-and-Use-Tax-Rates-Overview"
  },
  "TX": {
    "name": "Texas",
    "rate": 6.25,
    "url": "https://comptroller.texas.gov/taxes/sales/use-tax.php"
  },
  "UT": {
    "name": "Utah",
    "rate": 4.85,
    "url": "https://tax.utah.gov/forms-pubs/pub-25/"
  },
  "VT": {
    "name": "Vermont",
    "rate": 6,
    "url": "https://tax.vermont.gov/business/sales-and-use-tax/getting-started"
  },
  "VA": {
    "name": "Virginia",
    "rate": 4.3,
    "url": "https://www.tax.virginia.gov/sites/default/files/vatax-pdf/2026-760-instructions.pdf#page=21"
  },
  "WA": {
    "name": "Washington",
    "rate": 6.5,
    "url": "https://dor.wa.gov/taxes-rates/retail-sales-tax"
  },
  "WV": {
    "name": "West Virginia",
    "rate": 6,
    "url": "https://tax.wv.gov/Documents/TSD/tsd100.pdf#page=3"
  },
  "WI": {
    "name": "Wisconsin",
    "rate": 5,
    "url": "https://www.revenue.wi.gov/Pages/FAQS/pcs-taxrates.aspx/"
  },
  "WY": {
    "name": "Wyoming",
    "rate": 4,
    "url": "https://excise-tax-div.wyo.gov/general-administrative/excise-tax-faqs/"
  }
};
export const checked='2027-01-02';
export const stateNotes:Record<string,string>={
 AK:'Local levies still possible',DE:'Review gross receipts tax',OR:'Review commercial activity obligations',
 MT:'Check resort and special taxes',NH:'Check meals, rentals and special taxes',AZ:'Transaction privilege tax',
 HI:'General excise tax, check county surcharge',NM:'Gross receipts tax, obtain location code',
 CA:'Statewide minimum includes local components',NV:'Statewide minimum includes mandatory components',
 VA:'State component only',NE:'Check special districts',DC:'General rate confirmed through September 2027'
};
export const taxSources:Record<string,string[]>={
 CH:['https://www.estv.admin.ch/en/development-swiss-vat-rates','https://www.estv.admin.ch/en/vat-rates-switzerland','https://www.estv.admin.ch/en/vat-tax-liability'],
 GB:['https://www.gov.uk/vat-rates','https://www.gov.uk/register-for-vat','https://www.gov.uk/vat-on-services-from-abroad','https://www.gov.uk/government/publications/accounting-for-vat-on-goods-moving-between-great-britain-and-northern-ireland-from-1-january-2021/accounting-for-vat-on-goods-moving-between-great-britain-and-northern-ireland-from-1-january-2021'],
 GE:['https://www.matsne.gov.ge/en/document/view/1043717','https://www.rs.ge/IndividualEntrepreneur-en','https://nbg.gov.ge/en/monetary-policy/currency'],
 DE:['https://www.gesetze-im-internet.de/ustg_1980/__12.html'],EE:['https://www.emta.ee/en/admin/content/handbook_article/39']
};
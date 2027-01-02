# Review log · 2 January 2027

Check the national source and its version, territory and tax point before updating verifiedOn. For a change in law split the legal periods and keep the previous citation. Never move a statutory boundary to extend a check. Run tests/eu-market-review.test.ts and regenerate coverage.html with node hosteurope/coverage.mjs. Recheck before day 31 or immediately after a change. Newer tax points receive only a conditional reference for 30 days from verification. No expected liability after verification, no future dates and no automatic posting. Unresolved periods retain historicalThrough. Version dates indicate the applicable source version, not the first introduction of the rate.

Market | Last verified | Current authority or gap
---|---|---
France | 2027-01-02 | [FR](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054526012/2027-01-01) Mainland only. CGI art. 278 through 2026, then CIBS L213-151. Check Corsica and overseas territories separately.
Italy | 2027-01-02 | [IT](https://agenziaentrate.gov.it/portale/web/english/general-vat-rules-and-rates) Confirm ordinary IVA and invoice timing. Refer split payment and domestic reverse charges.
Spain | 2027-01-02 | [ES](https://sede.agenciatributaria.gob.es/Sede/iva/calculo-iva-repercutido-clientes/tipos-impositivos-iva.html) Mainland and Balearic IVA only. Route Canary Islands, Ceuta and Melilla separately.
Netherlands | 2027-01-02 | [NL](https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/btw/btw_berekenen_aan_uw_klanten/btw_berekenen/btw_tarief/) European Netherlands only. Check KOR participation before charging VAT.
Belgium | 2027-01-02 | [BE](https://finances.belgium.be/en/node/11953) Confirm standard R03 treatment. Check reduced construction and renovation cases.
Austria | 2027-01-02 | [AT](https://www.usp.gv.at/themen/steuern-finanzen/umsatzsteuer-ueberblick/steuersaetze-und-steuerbefreiungen-der-umsatzsteuer.html) UStG §10 version date. Refer special territorial and reduced-rate supplies.
Ireland | 2027-01-02 | [IE](https://www.revenue.ie/en/vat/vat-rates/search-vat-rates/current-vat-rates.aspx) Confirm Republic of Ireland supply location. Check temporary sector rates and Northern Ireland.
Poland | 2027-01-02 | [PL](https://podatki.gov.pl/en/value-added-tax/general-vat-rules-and-rates) Confirm applicable classification, split payment and invoice currency.
Sweden | 2027-01-02 | [SE](https://www.skatteverket.se/foretag/moms/momssatser.4.58d555751259e4d66168000409.html) VAT Act 2023:200 version date. Refer food, publishing and transport. Check new treatment of certain control and parking fees from April 2027.
Denmark | 2027-01-02 | [DK](https://skat.dk/erhverv/moms/i-gang-med-moms) Confirm Danish VAT territory. Greenland and Faroe Islands require separate analysis.
Portugal | 2027-01-02 | [PT](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/pages/iva18.aspx) Mainland only. Refer Madeira and Azores before applying a rate.
Finland | 2027-01-02 | [FI](https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/vat/rates-of-vat/) Check delivery and advance-payment dates and the Åland tax boundary.
Latvia | 2027-01-02 | [LV](https://www.vid.gov.lv/en/value-added-tax) Confirm standard PVN treatment. Check special domestic reverse charges.
Lithuania | 2027-01-02 | [LT](https://finmin.lrv.lt/en/competence-areas/taxation/main-taxes/value-added-tax/) Confirm PVM classification and reduced-rate effective dates.
Bulgaria | 2027-01-02 | [BG](https://nra.bg/wps/portal/nra/taxes/dds-v-balgariya/dds-bulgaria/) Check euro transition and prior BGN credit notes.
Croatia | 2027-01-02 | [HR](https://investcroatia.gov.hr/porezni-sustav/) Check reduced tourism and accommodation categories. Review temporary energy relief through March 2027 separately.
Cyprus | 2027-01-02 | [CY](https://www.mof.gov.cy/mof/customs/customs.nsf/All/A6D69566FE652E09C2258663002B4176) Confirm VAT territory and property treatment. Current reference corroborated by Customs for imports. Confirm domestic and service treatment.
Czechia | 2027-01-02 | [CZ](https://portal.gov.cz/en/informace/general-rules-and-vat-rates-INF-205) Confirm domestic reverse charge and tax point.
Greece | 2027-01-02 | [GR](https://www.aade.gr/en/services-information/useful-guides/commencement-business-activity/basic-vat-rates) Check island relief and Greek EL VAT identifiers.
Hungary | 2027-01-02 | [HU](https://njt.jog.gov.hu/jogszabaly/2007-127-00-00) Check invoice conversion and domestic reverse charge. Act CXXVII §82(1), January 2027 consolidation.
Luxembourg | 2027-01-02 | [LU](https://pfi.public.lu/fr/citoyen/tva/taux-tva.html) Exclude intermediate and super-reduced categories.
Malta | 2027-01-02 | [MT](https://mtca.gov.mt/business-tax/vat1/vat-compliance/vat-rates) Verify registration regime and special categories.
Romania | Historical through 2026-12-31 | 2027 law unconfirmed Check transition invoices and cash accounting.
Slovakia | 2027-01-02 | [SK](https://nove.slovensko.sk/en/life-events/finance/value-added-tax) Check classification against national reduced-rate schedules.
Slovenia | 2027-01-02 | [SI](https://www.fu.gov.si/en/taxes_and_other_duties/areas_of_work/value_added_tax_vat/) Check reduced rates and property treatment.
Cameroon | Historical through 2026-12-31 | 2027 law unconfirmed Combined 17.5% plus municipal surcharge of 10% of VAT. Verify withholding and whole francs.
Tanzania | Historical through 2026-12-31 | 2027 law unconfirmed Mainland only. Check withholding and potential 16% electronic payments to unregistered buyers. Exclude Zanzibar.
South Africa | 2027-01-02 | [ZA](https://www.sars.gov.za/types-of-tax/value-added-tax/) Check vendor registration, zero-rated supplies and imported services.
Mauritius | 2027-01-02 | [MU](https://mra.mu/index.php/taxes-duties/overview-of-taxes) Check registration, zero-rating and imported services.

## Storage pilot

The proposed limits are 32 MiB serialized company documents and 256 MiB encrypted record bodies across the instance. SQLite disk overhead, backups and free disk need separate monitoring. Lower caps via FINBUKS_COMPANY_BYTES and FINBUKS_STORE_BYTES. Run hosteurope/cleanup.mjs --expire with the private root and application user, never on an unverified dataset. This targets expired sessions, rate counters and matching expired pack/input pairs. Conflicts fail closed. Retain unmatched rows for investigation. No production schedule is enabled by this change.

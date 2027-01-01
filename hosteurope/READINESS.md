# Finbuks release evidence

## Runtime boundary

Run node hosteurope/isolate.mjs NEW_DIRECTORY after building Next. Start the resulting hosteurope/start.mjs with FB_PILOT_ROOT set to an existing private directory containing a separate 32-byte key. The artifact contains an allowlist of 13 local modules, the compiled statement page and its assets. No Next API server, SDK, cloud credentials or customer exports belong in this directory. This is a loopback-only synthetic rehearsal. Real accounts and general uploads stay disabled. The marketing build is separate and must not be used as a replacement backend.

| Source area (see firebase-inventory.txt for paths) | Host Europe mapping and gaps |
|---|---|
| managed-auth, account-activation, account routes, web-config discovery, email-verification | Local vault profile, register, login, logout, session. No production identity import, verification, recovery, MFA or old-session migration. |
| finclose-backend, activation, onboarding-history, tenancy, firm-tenancy, partner-store | Single owner tenant in SQLite. Shared firms, delegated review and onboarding write paths still require migration. |
| pack-store, pack-route-support, production-ledger, connection-store | Encrypted statement history and reconciliation tied to one unambiguous source pack. No production journal posting, period locks, connection tokens or multi-user audit trail. |
| document-store, upload-quarantine, data-rights | Encrypted sample quarantine. Scanner errors stop release. No regular document release, retention migration or subject request workflow. |
| rate-limit-shared, maintenance, runtime, pilot-certification | Local attempt counters and short-lived pilot object purge. No parity with production scheduling, certification or production retention. |

Before replacing the main application require an authorized offline identity export including UID, authentication methods, disabled/verified flags, password compatibility and session policy, Firestore collections and subcollections, RTDB paths and private object inventory with generations, hashes, tenant memberships and counts. Obtain a signed-off freeze point and rollback checkpoint. Keep the original intact. No live Firebase connection is needed or authorized for this procedure.

The rehearsal uses six synthetic record types and a single atomic encrypted bundle per owner. It is not a parser for provider backups. Compare independent source counts and hashes per tenant before importing, validate references, then restore into an empty private directory using a separate protected copy of the key. Compare every record and attachment before switching traffic. Reject ambiguous mappings, orphan objects, unknown types and duplicate imports. Do not activate a restored database with stale sessions. No purge or production cutover based on synthetic tests.

ClamAV is absent. The shared host had 2273 MiB available with swap in use, below the 3 GiB container minimum in https://docs.clamav.net/manual/Installing/Docker.html . No scanner installed. The only accepted statement input is a narrow synthetic grammar. Scanner tests use injected success/failure. Production requires verified signatures, capacity, quarantine, release and monitoring.

## Month-end coverage

Shared evidence for every row below is partial. lib/statement-intake.ts parses statements and lib/reconciliation.ts matches posted lines by amount, currency and date. lib/review-pack.ts and statement-prep.ts support proposed entries, missing-document questions and exceptions. The isolated page exports CSV and Markdown. No verified end-to-end live gateway feed, automated document collection, local chart certification, provider payroll report match, durable professional signature or external posting. A synthetic payout example is not a native integration.

| Markets | Local evidence and remaining gaps |
|---|---|
| Germany | DE standard comparison, DATEV draft fails full published layout coverage. No certified Lexoffice, sevDesk or DATEV import. |
| Estonia | EE standard-rate windows. Reduced treatment, KMD and local ledger acceptance unverified. |
| Finland, Latvia, Lithuania | Existing unverified suggestions. Snapshot comparison requires manual review. |
| France, Italy, Spain, Netherlands, Belgium, Austria, Ireland, Poland, Sweden, Denmark, Portugal | EU standard-rate reference only. No dated national rule engine, local chart or verified import file. |
| UK | GB standard comparison. No verified Xero or FreeAgent import, VAT filing or annual submission. |
| US | TX requires sourced local rate. MA and MI require zero local evidence and integral-cent results. Standard retail goods only. No automated nexus, all-state rules or live QuickBooks validation. |
| Georgia | Ordinary domestic VAT comparison and NBG reference quotes. No special-regime decision, statutory return or local ledger template. |
| Cameroon | Setup fields only for this workflow. No verified local pack. |

Source for the 14 review-only comparisons is the [EU VAT table](https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/), last checked there on 13 July 2026. That is a reference date, never a legal effective date. National sources for dated comparisons are attached in review.mjs. Provider references are listed in README.md. Obtain authorized sandbox companies and account/tax-code mappings for provider round trips before representing drafts as accepted files.

Automatic quotes use only the selected date and currencies. ECB supports EUR pairs, NBG supports GEL pairs, including USD. No inferred weekend, triangulation or substitute quote. Verify the accounting policy separately. Rates are normalized to 12 places before minor-unit rounding. Check hosteurope/rehearsal.test.mjs, eu.test.mjs, pilot.test.mjs and provider.test.mjs.


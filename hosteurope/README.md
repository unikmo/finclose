# Host Europe pilot

Only isolated synthetic accounts at example.invalid. This sidecar uses the existing statement parser and matcher. It does not take over the live Next application, reuse its cookies or require a Firebase key. One owner per workspace. The pilot does not support invitations, shared practice roles, recovery, billing or verified email. HTTP on loopback through SSH only. No public listener or production sign-up.

## Run

Use Node 22.24+ with --experimental-strip-types --import ./tests/register-ts-resolve.mjs from repo root. Run --test hosteurope/*.test.mjs. With umask 077, create a new 0700 root outside the checkout with a separate random 32-byte key file named key, mode 0600. Keep the key out of snapshots and source control. Set FB_PILOT_ROOT to the private root and run hosteurope/start.mjs with the same flags. Map local 127.0.0.1:19364 to VPS 127.0.0.1:3464 by SSH. Open /prepare. Synthetic CSV only, no real financial records. No background installation.

## Boundaries and migration

firebase-inventory.txt records direct text references, including comments. Review transitive callers as well. Current boundaries:

- managed-auth, email-verification, account-activation, account routes, ServiceOnboarding and web config discovery use provider IDs, client tokens and verification state. The pilot keeps its own synthetic scrypt identities, keyed email indexes and hour-long revocable sessions. Do not substitute email matching for UID mapping.
- finclose-backend, service-deployments, firm-tenancy, tenancy, partner stores, connection store, ledger, pack stores and rate-limit-shared own separate membership, OAuth, history, job and ledger keys. The pilot stores only a single owner's review evidence and synthetic ledger rows. Production needs equivalent ACL and transaction semantics before migration.
- document-store-firebase, onboarding-history and upload-quarantine require file generation, checksum, scanner and retention metadata. Pilot accepts a strict CSV grammar with fixed artificial counterparty, row, filename, content-type, byte and date bounds. Payloads are AES-256-GCM encrypted with the tenant, object, purpose and expiry authenticated. No real upload path. The clamdscan adapter is unverified and disconnected. Require a healthy scanner, signature freshness, quarantine, decompression limits, release evidence and end-to-end malware tests before enabling other uploads.
- Maintenance purge, cron-auth, policy monitoring, data-rights, privacy and health need independent cutover checks. Preserve OAuth states, external callback IDs, replay and idempotency records. No independent webhook receiver was migrated. No email sends or connector calls from this pilot.

Before any real cutover, obtain authorized immutable account, Firestore, realtime DB, file and rules snapshots plus counts, checksums, UID/tenant joins and job cursors. Require separately protected key escrow and a tested signed-session bridge with revocation parity. Block on missing identities, orphaned records, incomplete provider exports, unresolved claims or session incompatibility. Import into an empty isolated destination retaining primary IDs and original timestamps. Compare per-tenant counts, file digests, journal totals in each currency, membership negatives, verified identities and pending job IDs. Rehearse incremental reconciliation under a write freeze, backup and restore, security review and operator approval. Keep old IDs and source available for rollback. Stop writes, reconcile deltas and restore old routing if checks fail. No production migration in this release.

## Backup

Quiesce writes. Run node hosteurope/recover.mjs ROOT NEW_PRIVATE_DIRECTORY. It checks SQLite integrity, relationships, encrypted object authentication and counts. For restore, check the manifest SHA-256, copy the DB to a fresh private root under records with the separately retrieved key, never over live files. Verify counts and negative tenant checks offline. Do not serve restored sessions until revocations are reconciled. Reports expire in 24 hours. Delete temporary synthetic backups at the same deadline and destroy the test account directory/key at the end of the pilot. Backup expiry and destruction of accounts are operator tasks. This is not statutory retention or PITR.

## Review scope

Sources and start dates are in review.mjs. Texas standard taxable retail goods only. Locality, combined local component, nexus, registration, taxability and evidence come from reviewer input. No threshold or address inference. Exemption evidence is a reference, not certificate verification. Compare tax actually collected with reported remittances for one month. Credits, marketplace liability, filing periods, discounts and interest require independent review. Domestic VAT checks are a separate evidence worksheet, never an automatic jurisdiction switch. Georgian Tax Code articles 166–167 and amendment 6817 https://matsne.gov.ge/ka/document/view/4911996. No native Georgian export. Dated FX applies documented direct rates to matching dates and currency pairs only. No external feed, triangulation or estimated rates. Only original-currency ledger rows are matched. No gain/loss posting. Payout differences require review. Payroll is an external payout only.

Provider contracts checked against:
- https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/journalentry
- https://developer.xero.com/documentation/api/accounting/manualjournals
- https://developer.datev.de/de/file-format/details/datev-format/format-description/header

Draft builders emit balanced mapped examples only. No provider transport. Validate account permissions, restricted account types, country tax codes, currency, opening balances, current CSV templates and round-trip acceptance separately in approved sandboxes. DATEV header subset and account mapping are not approved. No claim of SmartAccounts, Lexoffice or other native import acceptance.

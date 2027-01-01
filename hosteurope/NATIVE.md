# Host Europe Next.js candidate

This replaces the runtime description in READINESS.md. The full app, including the existing /start/balance-books and /prepare screens, uses the Next.js build. The old isolated statement package is unnecessary. Do not copy staging data into production.

## Route coverage

- /api/account/register, /login, /session, /logout, /verification, /verify and /password-reset under /api/account use local accounts, verification, opaque sessions and reset handling. /reset-password consumes a one-use link. /api/account/firebase-session returns 410. No legacy token exchange, automatic federation or session conversion.
- /api/service-deployments/*, /api/initialization/*, company ownership, onboarding history and ledger controls use host-store.ts through finclose-backend.ts and production-ledger.ts. Sample upload and preparation remain separate actions. Review requires selecting the file again.
- /api/review-pack, /api/review-packs, /api/review-packs/[packId], /api/review-packs/documents, /api/ledger-review and connector state use local account and store adapters. The stateless review route exports entries directly. Saved packs and document records use separate APIs. Real data stays blocked.
- /api/activations, /api/firms, /api/my-firms, /api/firm-* and /api/maintenance/purge use the same local adapters. Multi-user lifecycle, scheduled purge, provider connections and production closing controls require acceptance tests. No third-party ledger authorization or posting was performed.
- /api/health and /api/runtime use local readiness. /api/pilot-certification deliberately blocks external identity migration and host isolation approval. The runtime also requires code review to lift HOST_MIGRATION_AND_SCANNER_SIGNOFF_REQUIRED. Do not bypass the release gates.

## Private deployment evidence

Node 22.24 with node:sqlite, clean offline npm ci, npm test, npm run build. FINBUKS_PRIVATE_ROOT must be an absolute private 0700 directory outside the release and web root. Provision a distinct 32-byte random key file with mode 0600 there. Use umask 077. Do not reuse the pilot database or its key. The local adapter encrypts the workflow tree, document set, sessions and individual objects using AES-GCM. Database revisions use compare-and-swap. Tree and document set are whole encrypted snapshots, unsuitable for untested production volumes. TTL metadata is not an automatic deletion mechanism. Verify cleanup jobs, concurrent load, backup and retention before cutover.

## Offline rehearsal and release conditions

Run the tests/restore-native.test.ts test through npm test. tests/offline/restore.mjs takes a normalized synthetic bundle, independent manifest and non-existing output directory. It has no network dependency. It accepts only synthetic addresses, preserves UIDs in migration hold, checks hashes and ownership, and cannot import a live vendor dump. No restored session is accepted. Production requires an approved offline export with provider/authentication methods, disabled and verified states, UIDs, hash compatibility, MFA, organization ownership, roles, workflow paths, ledger collections, files, generations and independent counts and hashes. Map every collection and nested path, validate every tenant, prove recovery and agree how existing credentials and sessions transition before release. No cloud SDK or credentials belong in the runtime.

Verify private sender configuration, verification and reset delivery, scanner installation and signature freshness on a host with adequate capacity, fail-closed quarantine and retention. Test production-sized encrypted restores with keys backed up separately. Keep old data immutable and the current production release available. Roll back by restoring the previous release and its original data path before reopening writes. A post-write rollback requires change reconciliation.

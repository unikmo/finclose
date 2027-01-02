const preview = process.env.NEXT_PUBLIC_FINBUKS_PREVIEW === '1';
const safeguards = [
  {
    title: 'EU-Only Hosting',
    details: 'Customer records are intended to stay on EU-hosted infrastructure for the Finbuks preparation workspace.'
  },
  {
    title: 'GDPR Compliance',
    details: 'Access is tenant-scoped, retention is controlled, and data-subject rights are handled through the privacy process.'
  },
  {
    title: 'Read-Only Prep Layer (Zero Unapproved Ledger Posts)',
    details: 'Finbuks prepares proposed entries for review. Nothing is posted to the existing ledger without human sign-off.'
  },
  {
    title: 'Full Audit Trail Export',
    details: 'Review packs, source fingerprints and journal evidence can be exported for the accountant and the audit file.'
  }
] as const;

export default function SecurityStrip() {
  if (preview) return (
    <section className="security-strip" aria-label="Preview data">
      <div className="security-strip-heading"><p className="prep-eyebrow">Host Europe · Sample data</p>
        <h2>Review without connecting a ledger</h2>
        <p>The preview uses fictional records. No bank connection, document upload or ledger posting is available.</p>
      </div>
    </section>
  );
  return (
    <section className="security-strip" aria-label="EU Security and Trust">
      <div className="security-strip-heading">
        <p className="prep-eyebrow">EU Security & Trust</p>
        <h2>Controlled review layer</h2>
      </div>
      <div className="security-grid">
        {safeguards.map(item => (
          <div className="security-item" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.details}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

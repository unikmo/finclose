import Link from 'next/link';

const safeguards = [
  { title: 'EU-only servers', status: 'Deployment target', details: 'EU-only hosting and processor locations must be verified before an EU-only guarantee.' },
  { title: 'GDPR compliance', status: 'Review required', details: 'Tenant-based access, retention controls and data rights; DPA and transfer review remain required.' },
  { title: 'Read-only prep layer', status: 'No unapproved ledger posts', details: 'Prepare proposed entries for review. Your ledger stays in place and you retain sign-off.' },
  { title: 'Audit trail export', status: 'Review-pack evidence', details: 'Download company review data, journals and VAT working papers. Full production audit coverage needs verification.' }
] as const;

export default function SecurityStrip() {
  return (
    <section className="security-strip" aria-label="Security and data handling">
      <div className="security-strip-heading">
        <p className="prep-eyebrow">Data protection & control</p>
        <h2>Financial records stay under your control.</h2>
      </div>
      <div className="security-grid">
        {safeguards.map(item => (
          <div className="security-item" key={item.title}>
            <h3>{item.title}</h3>
            <span className="security-status">{item.status}</span>
            <p>{item.details}</p>
          </div>
        ))}
      </div>
      <Link className="security-link" href="/privacy">Read our privacy notice →</Link>
    </section>
  );
}

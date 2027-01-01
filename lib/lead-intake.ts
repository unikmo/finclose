import { notifyAdmin } from './admin-alert';
import { sendMailNonBlocking } from './mailer';

const emailPattern = /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/;

export type LeadInput = {
  name: string;
  email: string;
  source: string;
  note?: string;
};

export function normalizeLead(body: Record<string, unknown>): LeadInput {
  const name = String(body.name || '').trim().slice(0, 100);
  const email = String(body.email || '').trim().slice(0, 254);
  const source = String(body.source || 'preview').trim().slice(0, 40);
  const note = String(body.note || '').trim().slice(0, 500);
  if (!name) throw Object.assign(new Error('Please enter your name.'), { status: 400 });
  if (!emailPattern.test(email)) throw Object.assign(new Error('Please enter a valid email address.'), { status: 400 });
  return { name, email, source, note };
}

export function acceptLead(lead: LeadInput) {
  notifyAdmin({
    eventType: lead.source === 'partners' ? 'PartnerPreview' : 'PreviewRequest',
    userName: lead.name,
    userEmail: lead.email,
    details: {
      source: lead.source,
      note: lead.note || '(none)'
    },
    actionTaken: 'Lead recorded for follow-up. No payment collected.'
  });
  sendMailNonBlocking({
    to: lead.email,
    subject: 'Finbuks preview request received',
    text: `Hello ${lead.name},\n\nWe received your request for a free 1-month preview. We will reply by email.\n\nFinbuks`,
    html: `<p>Hello ${lead.name},</p><p>We received your request for a free 1-month preview. We will reply by email.</p><p>Finbuks</p>`
  });
  return { ok: true };
}

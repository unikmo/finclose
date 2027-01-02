import {productionGuard} from '../../../lib/production-guard';
import { NextRequest, NextResponse } from 'next/server';
import { notifyAdmin } from '../../../lib/admin-alert';
import { sendMail, sendMailNonBlocking } from '../../../lib/mailer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const emailPattern = /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/;
const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

function isSameOrigin(req: NextRequest) {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const denied=await productionGuard('contact',req);
  if(denied)return denied;
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 });
  const raw = await req.text();
  if (raw.length > 12000) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  if (text(body.website, 200)) return NextResponse.json({ ok: true });

  const name = text(body.name, 100);
  const email = text(body.email, 254);
  const topic = text(body.topic, 60) || 'General';
  const message = text(body.message, 5000);
  if (!name || /[\r\n\x00-\x1f]/.test(name)) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
  if (!emailPattern.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (message.length < 2) return NextResponse.json({ error: 'Please enter a message.' }, { status: 400 });

  notifyAdmin({
    eventType: 'Contact',
    userName: name,
    userEmail: email,
    details: { topic, message },
    actionTaken: 'Contact form accepted for follow-up.'
  });
  sendMailNonBlocking({
    to: email,
    subject: 'Finbuks received your message',
    text: `Hello ${name},\n\nWe received your message and will reply by email.\n\nFinbuks`,
    html: `<p>Hello ${name},</p><p>We received your message and will reply by email.</p><p>Finbuks</p>`
  });
  const inbox = process.env.ADMIN_NOTIFY_EMAIL || process.env.CONTACT_TO_EMAIL || '';
  if (inbox) {
    await sendMail({
      to: inbox,
      subject: `Finbuks enquiry: ${topic.replace(/[\r\n]+/g, ' ')}`,
      text: `Name: ${name}\nReply address: ${email}\nTopic: ${topic}\n\n${message}`,
      replyTo: email
    });
  } else {
    console.error('contact-inbox-not-configured');
  }
  return NextResponse.json({ ok: true });
}

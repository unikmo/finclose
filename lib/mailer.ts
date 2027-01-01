import nodemailer from 'nodemailer';

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

export type MailResult = { ok: boolean; skipped?: boolean; error?: string };

type TransportKind = 'smtp' | 'resend' | 'mailgun';

const emailPattern = /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/;

let testTransport: { send: (message: MailMessage) => Promise<void> } | null = null;

export function setMailTransportForTests(transport: { send: (message: MailMessage) => Promise<void> } | null) {
  testTransport = transport;
}

function env(name: string) {
  return String(process.env[name] || '').trim();
}

function transportKind(): TransportKind {
  const raw = env('MAIL_TRANSPORT').toLowerCase();
  if (raw === 'resend' || raw === 'mailgun') return raw;
  return 'smtp';
}

export function mailFrom() {
  return env('MAIL_FROM') || 'Finbuks <noreply@finbuks.com>';
}

export function mailReplyTo() {
  return env('MAIL_REPLY_TO') || undefined;
}

export function adminNotifyEmail() {
  return env('ADMIN_NOTIFY_EMAIL');
}

function smtpConfig() {
  return {
    host: env('SMTP_HOST') || env('CONTACT_SMTP_HOST') || 'mail.finbuks.com',
    port: Number(env('SMTP_PORT') || 465),
    secure: (env('SMTP_SECURE') || 'true').toLowerCase() !== 'false',
    user: env('SMTP_USER') || env('CONTACT_SMTP_USER'),
    pass: (env('SMTP_PASS') || env('CONTACT_SMTP_PASSWORD')).replace(/\s/g, '')
  };
}

export function mailConfigured() {
  if (testTransport) return true;
  const kind = transportKind();
  if (kind === 'resend') return Boolean(env('RESEND_API_KEY'));
  if (kind === 'mailgun') return Boolean(env('MAILGUN_API_KEY') && env('MAILGUN_DOMAIN'));
  const smtp = smtpConfig();
  return Boolean(smtp.host && smtp.user && smtp.pass);
}

function isAuthError(error: unknown) {
  const code = String((error as { code?: string; responseCode?: number })?.code || '');
  const status = Number((error as { responseCode?: number })?.responseCode || 0);
  return code === 'EAUTH' || status === 535 || status === 534;
}

function isServerError(error: unknown) {
  const status = Number((error as { responseCode?: number; status?: number })?.responseCode || (error as { status?: number })?.status || 0);
  return status >= 500 && status <= 599;
}

function isTransient(error: unknown) {
  if (isAuthError(error) || isServerError(error)) return false;
  const code = String((error as { code?: string })?.code || '');
  return ['ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'ECONNRESET', 'EPIPE', 'ENOTFOUND', 'EAI_AGAIN'].includes(code)
    || /tls|socket|timeout|network/i.test(String((error as Error)?.message || ''));
}

async function sleep(ms: number) {
  await new Promise(resolve => setTimeout(resolve, ms));
}

async function sendSmtp(message: MailMessage) {
  const smtp = smtpConfig();
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true
  });
  await transport.sendMail({
    from: mailFrom(),
    to: message.to,
    replyTo: message.replyTo || mailReplyTo(),
    subject: message.subject,
    text: message.text,
    html: message.html
  });
}

async function sendResend(message: MailMessage) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env('RESEND_API_KEY')}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      from: mailFrom(),
      to: [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
      reply_to: message.replyTo || mailReplyTo()
    })
  });
  if (!response.ok) {
    const error = new Error(`resend_${response.status}`) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
}

async function sendMailgun(message: MailMessage) {
  const domain = env('MAILGUN_DOMAIN');
  const body = new URLSearchParams({
    from: mailFrom(),
    to: message.to,
    subject: message.subject,
    text: message.text
  });
  if (message.html) body.set('html', message.html);
  const reply = message.replyTo || mailReplyTo();
  if (reply) body.set('h:Reply-To', reply);
  const response = await fetch(`https://api.mailgun.net/v3/${encodeURIComponent(domain)}/messages`, {
    method: 'POST',
    headers: {
      authorization: `Basic ${Buffer.from(`api:${env('MAILGUN_API_KEY')}`).toString('base64')}`
    },
    body
  });
  if (!response.ok) {
    const error = new Error(`mailgun_${response.status}`) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
}

async function deliver(message: MailMessage) {
  if (testTransport) {
    await testTransport.send(message);
    return;
  }
  const kind = transportKind();
  if (kind === 'resend') return sendResend(message);
  if (kind === 'mailgun') return sendMailgun(message);
  return sendSmtp(message);
}

export async function sendMail(message: MailMessage): Promise<MailResult> {
  if (!emailPattern.test(message.to)) return { ok: false, error: 'invalid_recipient' };
  if (!mailConfigured()) {
    console.error('mail-not-configured', transportKind());
    return { ok: false, skipped: true, error: 'not_configured' };
  }
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await deliver(message);
      return { ok: true };
    } catch (error) {
      lastError = error;
      if (!isTransient(error) || attempt === 2) break;
      await sleep(200 * 2 ** attempt);
    }
  }
  const code = String((lastError as { code?: string; status?: number })?.code || (lastError as { status?: number })?.status || 'UNKNOWN');
  console.error('mail-send-failed', code);
  return { ok: false, error: code };
}

export function sendMailNonBlocking(message: MailMessage) {
  void sendMail(message).catch(error => {
    console.error('mail-send-unhandled', (error as Error).message);
  });
}

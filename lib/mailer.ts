import nodemailer, { type Transporter } from 'nodemailer';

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
const DEFAULT_RETRY_DELAYS_MS = [8000, 16000, 32000, 64000];

let testTransport: { send: (message: MailMessage) => Promise<void> } | null = null;
let retryDelaysMs = DEFAULT_RETRY_DELAYS_MS;
let smtpTransport: Transporter | null = null;
let smtpTransportKey = '';
let queueTail: Promise<void> = Promise.resolve();
let inFlight = 0;
let maxInFlight = 0;

export function setMailTransportForTests(transport: { send: (message: MailMessage) => Promise<void> } | null) {
  testTransport = transport;
  retryDelaysMs = transport ? [0, 0, 0, 0] : DEFAULT_RETRY_DELAYS_MS;
  inFlight = 0;
  maxInFlight = 0;
}

export function setMailRetryDelaysForTests(delays: number[] | null) {
  retryDelaysMs = delays || DEFAULT_RETRY_DELAYS_MS;
}

export function mailQueueStatsForTests() {
  return { inFlight, maxInFlight };
}

export async function waitForMailQueueForTests() {
  await queueTail;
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

function errorCode(error: unknown) {
  return String((error as { code?: string })?.code || '');
}

function errorStatus(error: unknown) {
  return Number(
    (error as { responseCode?: number; status?: number })?.responseCode
    || (error as { status?: number })?.status
    || 0
  );
}

function errorText(error: unknown) {
  return String((error as { message?: string; response?: string })?.message || (error as { response?: string })?.response || '');
}

function isAuthError(error: unknown) {
  const code = errorCode(error);
  const status = errorStatus(error);
  return code === 'EAUTH' || status === 535 || status === 534;
}

function isServerError(error: unknown) {
  const status = errorStatus(error);
  return status >= 500 && status <= 599;
}

export function isTransientMailError(error: unknown) {
  if (isAuthError(error)) return false;
  const status = errorStatus(error);
  if (status === 421) return true;
  if (isServerError(error)) return false;
  const code = errorCode(error);
  if (['ESOCKET', 'ECONNECTION', 'ETIMEDOUT', 'EDNS', 'ECONNRESET', 'EPIPE', 'ENOTFOUND', 'EAI_AGAIN'].includes(code)) {
    return true;
  }
  return /421|too many concurrent|tls|socket|timeout|network|dns/i.test(errorText(error));
}

async function sleep(ms: number) {
  if (ms <= 0) return;
  await new Promise(resolve => setTimeout(resolve, ms));
}

function enqueue<T>(work: () => Promise<T>): Promise<T> {
  const run = queueTail.then(work, work);
  queueTail = run.then(() => undefined, () => undefined);
  return run;
}

function pooledSmtpTransport() {
  const smtp = smtpConfig();
  const key = `${smtp.host}:${smtp.port}:${smtp.secure}:${smtp.user}`;
  if (smtpTransport && smtpTransportKey === key) return smtpTransport;
  if (smtpTransport) smtpTransport.close();
  smtpTransport = nodemailer.createTransport({
    pool: true,
    maxConnections: 1,
    maxMessages: 50,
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
  smtpTransportKey = key;
  return smtpTransport;
}

async function sendSmtp(message: MailMessage) {
  await pooledSmtpTransport().sendMail({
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

function logFinalFailure(message: MailMessage, error: unknown, attempts: number) {
  const code = errorCode(error) || String(errorStatus(error) || 'UNKNOWN');
  console.error('mail-send-failed', {
    code,
    responseCode: errorStatus(error) || undefined,
    message: errorText(error) || undefined,
    to: message.to,
    subject: message.subject,
    attempts
  });
  return code;
}

async function sendMailNow(message: MailMessage): Promise<MailResult> {
  if (!emailPattern.test(message.to)) return { ok: false, error: 'invalid_recipient' };
  if (!mailConfigured()) {
    console.error('mail-not-configured', transportKind());
    return { ok: false, skipped: true, error: 'not_configured' };
  }
  let lastError: unknown;
  const maxAttempts = retryDelaysMs.length + 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await deliver(message);
      return { ok: true };
    } catch (error) {
      lastError = error;
      if (!isTransientMailError(error) || attempt === maxAttempts) break;
      await sleep(retryDelaysMs[attempt - 1] || 0);
    } finally {
      inFlight = Math.max(0, inFlight - 1);
    }
  }
  return { ok: false, error: logFinalFailure(message, lastError, maxAttempts) };
}

export async function sendMail(message: MailMessage): Promise<MailResult> {
  return enqueue(() => sendMailNow(message));
}

export function sendMailNonBlocking(message: MailMessage) {
  void sendMail(message).catch(error => {
    console.error('mail-send-unhandled', {
      message: (error as Error).message,
      to: message.to,
      subject: message.subject
    });
  });
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { adminAlertSubject, notifyAdmin } from '../lib/admin-alert';
import { consumeVerification, issueVerification, setVerificationStoreForTests } from '../lib/email-verification';
import { acceptLead, normalizeLead } from '../lib/lead-intake';
import {
  isTransientMailError,
  mailQueueStatsForTests,
  sendMail,
  sendMailNonBlocking,
  setMailRetryDelaysForTests,
  setMailTransportForTests,
  waitForMailQueueForTests,
  type MailMessage
} from '../lib/mailer';

process.env.FINCLOSE_VERIFICATION_MEMORY = '1';
process.env.ADMIN_NOTIFY_EMAIL = 'admin@example.test';

const sent: MailMessage[] = [];

test.beforeEach(() => {
  sent.length = 0;
  setVerificationStoreForTests(null);
  setMailTransportForTests({
    async send(message) { sent.push(message); }
  });
});

test.after(() => {
  setMailTransportForTests(null);
});

test('verification tokens are hashed, expire, and accept a 6-digit code', async () => {
  await issueVerification({ email: 'ada@example.test', name: 'Ada', user_id: 'u1' });
  assert.equal(sent.length, 1);
  const code = sent[0].text.match(/\b(\d{6})\b/)?.[1];
  assert.ok(code);
  const verified = await consumeVerification({ email: 'ada@example.test', code });
  assert.equal(verified.email, 'ada@example.test');
  await assert.rejects(() => consumeVerification({ email: 'ada@example.test', code }), /invalid or expired/);
});

test('admin alert subject uses the exact required format', () => {
  assert.equal(
    adminAlertSubject({ eventType: 'Registration', userName: 'Ada Lovelace', userEmail: 'ada@example.test' }),
    '[Finbuks] New Registration: Ada Lovelace (ada@example.test)'
  );
});

test('lead intake validates input and queues confirmation plus admin alert', async () => {
  const lead = normalizeLead({ name: 'Ada', email: 'ada@example.test', source: 'pricing', note: 'Need a preview' });
  const started = Date.now();
  assert.deepEqual(acceptLead(lead), { ok: true });
  assert.ok(Date.now() - started < 50);
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.ok(sent.some(message => message.subject === '[Finbuks] New PreviewRequest: Ada (ada@example.test)'));
  assert.ok(sent.some(message => message.to === 'ada@example.test' && /preview request received/i.test(message.subject)));
});

test('admin notify is non-blocking when transport is slow', async () => {
  setMailTransportForTests({
    async send(message) {
      await new Promise(resolve => setTimeout(resolve, 80));
      sent.push(message);
    }
  });
  const started = Date.now();
  notifyAdmin({
    eventType: 'Contact',
    userName: 'Ada',
    userEmail: 'ada@example.test',
    details: { topic: 'General' },
    actionTaken: 'Queued'
  });
  assert.ok(Date.now() - started < 40);
  await new Promise(resolve => setTimeout(resolve, 120));
  assert.equal(sent[0]?.subject, '[Finbuks] New Contact: Ada (ada@example.test)');
});

test('mailer uses the injected transport', async () => {
  const result = await sendMail({ to: 'user@example.test', subject: 'Hello', text: 'Body' });
  assert.equal(result.ok, true);
  assert.equal(sent[0].to, 'user@example.test');
});

test('parallel sends run one at a time through the queue', async () => {
  let current = 0;
  let peak = 0;
  setMailTransportForTests({
    async send(message) {
      current += 1;
      peak = Math.max(peak, current);
      await new Promise(resolve => setTimeout(resolve, 30));
      sent.push(message);
      current -= 1;
    }
  });
  sendMailNonBlocking({ to: 'admin@example.test', subject: 'Admin', text: 'a' });
  sendMailNonBlocking({ to: 'ada@example.test', subject: 'Finbuks preview request received', text: 'b' });
  await waitForMailQueueForTests();
  assert.equal(peak, 1);
  assert.equal(mailQueueStatsForTests().maxInFlight, 1);
  assert.equal(sent.length, 2);
});

test('lead confirmation and admin alert both send when queued together', async () => {
  const lead = normalizeLead({ name: 'Ada', email: 'ada@example.test', source: 'pricing' });
  acceptLead(lead);
  await waitForMailQueueForTests();
  assert.equal(sent.length, 2);
  assert.ok(sent.some(message => message.subject === '[Finbuks] New PreviewRequest: Ada (ada@example.test)'));
  assert.ok(sent.some(message => message.subject === 'Finbuks preview request received'));
});

test('transient SMTP errors retry and then succeed', async () => {
  let attempts = 0;
  setMailRetryDelaysForTests([0, 0, 0, 0]);
  setMailTransportForTests({
    async send(message) {
      attempts += 1;
      if (attempts < 3) {
        const error = new Error('421 Too many concurrent SMTP connections') as Error & { code?: string; responseCode?: number };
        error.code = attempts === 1 ? 'ESOCKET' : 'EDNS';
        error.responseCode = 421;
        throw error;
      }
      sent.push(message);
    }
  });
  const result = await sendMail({ to: 'ada@example.test', subject: 'Finbuks preview request received', text: 'ok' });
  assert.equal(result.ok, true);
  assert.equal(attempts, 3);
});

test('auth errors are not retried and the final failure is logged', async () => {
  let attempts = 0;
  const logs: unknown[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => { logs.push(args); };
  setMailRetryDelaysForTests([0, 0, 0, 0]);
  setMailTransportForTests({
    async send() {
      attempts += 1;
      const error = new Error('Invalid login') as Error & { code?: string; responseCode?: number };
      error.code = 'EAUTH';
      error.responseCode = 535;
      throw error;
    }
  });
  try {
    const result = await sendMail({ to: 'ada@example.test', subject: 'Nope', text: 'x' });
    assert.equal(result.ok, false);
    assert.equal(attempts, 1);
    assert.equal(logs[0]?.[0], 'mail-send-failed');
    assert.equal((logs[0]?.[1] as { to?: string }).to, 'ada@example.test');
  } finally {
    console.error = original;
  }
});

test('ESOCKET, ECONNECTION, ETIMEDOUT, EDNS and 421 are transient', () => {
  for (const code of ['ESOCKET', 'ECONNECTION', 'ETIMEDOUT', 'EDNS']) {
    assert.equal(isTransientMailError(Object.assign(new Error(code), { code })), true, code);
  }
  assert.equal(isTransientMailError(Object.assign(new Error('busy'), { responseCode: 421 })), true);
  assert.equal(isTransientMailError(Object.assign(new Error('auth'), { code: 'EAUTH', responseCode: 535 })), false);
  assert.equal(isTransientMailError(Object.assign(new Error('fail'), { responseCode: 550 })), false);
});

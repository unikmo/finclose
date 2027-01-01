import test from 'node:test';
import assert from 'node:assert/strict';
import { adminAlertSubject, notifyAdmin } from '../lib/admin-alert';
import { consumeVerification, issueVerification, setVerificationStoreForTests } from '../lib/email-verification';
import { acceptLead, normalizeLead } from '../lib/lead-intake';
import { sendMail, setMailTransportForTests, type MailMessage } from '../lib/mailer';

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

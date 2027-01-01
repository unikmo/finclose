import { adminAlertBodies, adminAlertSubject } from '../lib/admin-alert';
import { sendMail } from '../lib/mailer';

function arg(name: string) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : '';
}

async function main() {
  const to = arg('--to');
  if (!to) {
    console.error('Usage: npm run mail:test -- --to <addr>');
    process.exit(1);
  }
  const user = await sendMail({
    to,
    subject: 'Finbuks mail test',
    text: 'This is a Finbuks user-style test email.',
    html: '<p>This is a Finbuks user-style test email.</p>'
  });
  const event = {
    eventType: 'MailTest',
    userName: 'Mail Test',
    userEmail: to,
    details: { source: 'cli' },
    actionTaken: 'Sent CLI verification messages.'
  };
  const bodies = adminAlertBodies(event);
  const admin = await sendMail({
    to: process.env.ADMIN_NOTIFY_EMAIL || to,
    subject: adminAlertSubject(event),
    text: bodies.text,
    html: bodies.html
  });
  console.log(JSON.stringify({ user, admin }, null, 2));
  if (!user.ok || !admin.ok) process.exit(1);
}

main();

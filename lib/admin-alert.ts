import { adminNotifyEmail, sendMailNonBlocking } from './mailer';

export type AdminEvent = {
  eventType: string;
  userName: string;
  userEmail: string;
  details: Record<string, string>;
  actionTaken: string;
};

export function adminAlertSubject(event: Pick<AdminEvent, 'eventType' | 'userName' | 'userEmail'>) {
  return `[Finbuks] New ${event.eventType}: ${event.userName} (${event.userEmail})`;
}

export function adminAlertBodies(event: AdminEvent, timestamp = new Date().toISOString()) {
  const detailLines = Object.entries(event.details).map(([key, value]) => `${key}: ${value}`);
  const text = [
    `Timestamp: ${timestamp}`,
    `Name: ${event.userName}`,
    `Email: ${event.userEmail}`,
    'Submitted details:',
    ...detailLines,
    `Action taken: ${event.actionTaken}`
  ].join('\n');
  const html = `<pre>${text.replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char] || char))}</pre>`;
  return { text, html };
}

export function notifyAdmin(event: AdminEvent) {
  const to = adminNotifyEmail();
  if (!to) {
    console.error('admin-notify-not-configured');
    return;
  }
  const bodies = adminAlertBodies(event);
  sendMailNonBlocking({
    to,
    subject: adminAlertSubject(event),
    text: bodies.text,
    html: bodies.html
  });
}

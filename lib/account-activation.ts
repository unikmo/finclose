import { NextResponse } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { accountResponse } from './lab-auth';
import { firebaseApp } from './finclose-backend';
import { isRealDataMode } from './runtime-mode';
import type { VerificationRecord } from './email-verification';

export async function activateVerifiedAccount(record: VerificationRecord, redirect = false) {
  if (isRealDataMode()) {
    await getAuth(firebaseApp()).updateUser(record.user_id, { emailVerified: true });
    if (redirect) return NextResponse.redirect(new URL('/start/balance-books?verified=1', process.env.FINCLOSE_PUBLIC_URL || 'https://finbuks.com'));
    return NextResponse.json({ verified: true, email: record.email });
  }
  const { realtimeDatabase } = await import('./finclose-backend');
  const crypto = await import('node:crypto');
  const emailKey = crypto.createHash('sha256').update(record.email).digest('hex');
  const ref = realtimeDatabase().ref(`finclose_lab_users/${emailKey}`);
  const snap = await ref.once('value');
  if (snap.exists()) {
    await ref.update({ status: 'ACTIVE', email_verified: true, updated_at: Date.now() });
    const value = snap.val() as Record<string, unknown>;
    const user = { user_id: String(value.user_id), name: String(value.name || record.name), email: record.email, email_verified: true };
    if (redirect) return NextResponse.redirect(new URL('/start/balance-books?verified=1', process.env.FINCLOSE_PUBLIC_URL || 'https://finbuks.com'));
    return accountResponse(user);
  }
  return NextResponse.json({ verified: true, email: record.email });
}

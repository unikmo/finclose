import crypto from 'node:crypto';
import { sendMail } from './mailer';

export type VerificationRecord = {
  email: string;
  name: string;
  user_id: string;
  token_hash: string;
  code_hash: string;
  expires_at: number;
  created_at: number;
  last_sent_at: number;
};

type Store = {
  get(email: string): Promise<VerificationRecord | null>;
  findByTokenHash(tokenHash: string): Promise<VerificationRecord | null>;
  set(record: VerificationRecord): Promise<void>;
  delete(email: string): Promise<void>;
};

const memory = new Map<string, VerificationRecord>();
const memoryStore: Store = {
  async get(email) { return memory.get(email) || null; },
  async findByTokenHash(tokenHash) {
    return [...memory.values()].find(item => item.token_hash === tokenHash) || null;
  },
  async set(record) { memory.set(record.email, record); },
  async delete(email) { memory.delete(email); }
};

function emailKey(email: string) {
  return crypto.createHash('sha256').update(email).digest('hex');
}

async function rtdbStore(): Promise<Store | null> {
  try {
    const { realtimeDatabase } = await import('./finclose-backend');
    const db = realtimeDatabase();
    return {
      async get(email) {
        const snap = await db.ref(`finclose_email_verifications/${emailKey(email)}`).once('value');
        return snap.exists() ? snap.val() as VerificationRecord : null;
      },
      async findByTokenHash(tokenHash) {
        const snap = await db.ref('finclose_email_verifications').orderByChild('token_hash').equalTo(tokenHash).limitToFirst(1).once('value');
        const value = snap.val() as Record<string, VerificationRecord> | null;
        return value ? Object.values(value)[0] : null;
      },
      async set(record) {
        await db.ref(`finclose_email_verifications/${emailKey(record.email)}`).set(record);
      },
      async delete(email) {
        await db.ref(`finclose_email_verifications/${emailKey(email)}`).remove();
      }
    };
  } catch {
    return null;
  }
}

let storeOverride: Store | null = null;
const TOKEN_TTL_MS = 30 * 60 * 1000;
const RESEND_WINDOW_MS = 60 * 1000;

export function setVerificationStoreForTests(next: Store | null) {
  storeOverride = next;
  memory.clear();
}

async function activeStore() {
  if (storeOverride) return storeOverride;
  if (process.env.NODE_ENV === 'test' || process.env.FINCLOSE_VERIFICATION_MEMORY === '1') return memoryStore;
  return (await rtdbStore()) || memoryStore;
}

function hash(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function publicBaseUrl() {
  return String(process.env.FINCLOSE_PUBLIC_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://finbuks.com').replace(/\/$/, '');
}

export async function issueVerification(input: { email: string; name: string; user_id: string }) {
  const email = input.email.trim().toLowerCase();
  const store = await activeStore();
  const existing = await store.get(email);
  const now = Date.now();
  if (existing && now - existing.last_sent_at < RESEND_WINDOW_MS) {
    const error = new Error('please wait before requesting another verification email');
    (error as Error & { status?: number }).status = 429;
    throw error;
  }
  const token = crypto.randomBytes(24).toString('base64url');
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const record: VerificationRecord = {
    email,
    name: input.name,
    user_id: input.user_id,
    token_hash: hash(token),
    code_hash: hash(code),
    expires_at: now + TOKEN_TTL_MS,
    created_at: existing?.created_at || now,
    last_sent_at: now
  };
  await store.set(record);
  const link = `${publicBaseUrl()}/verify-email?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
  const text = `Confirm your Finbuks account.\n\nOpen this link: ${link}\nOr enter this 6-digit code: ${code}\n\nThe link and code expire in 30 minutes.`;
  const sent=await sendMail({
    to: email,
    subject: 'Confirm your Finbuks email',
    text,
    html: `<p>Confirm your Finbuks account.</p><p><a href="${link}">Verify email</a></p><p>Or enter this 6-digit code: <strong>${code}</strong></p><p>The link and code expire in 30 minutes.</p>`
  });
  if(!sent.ok&&process.env.FINBUKS_PRIVATE_ROOT)throw Object.assign(Error('Verification mail unavailable'),{status:503});
  return { expires_at: record.expires_at };
}

export async function consumeVerification(input: { email?: string; token?: string; code?: string }) {
  const store = await activeStore();
  const email = String(input.email || '').trim().toLowerCase();
  const now = Date.now();
  let match: VerificationRecord | null = null;
  if (input.token) match = await store.findByTokenHash(hash(input.token));
  if (!match && email) match = await store.get(email);
  if (!match || match.expires_at <= now) {
    const error = new Error('verification link or code is invalid or expired');
    (error as Error & { status?: number }).status = 400;
    throw error;
  }
  const tokenOk = Boolean(input.token && match.token_hash === hash(input.token));
  const codeOk = Boolean(input.code && match.code_hash === hash(String(input.code).trim()) && (!email || match.email === email));
  if (!tokenOk && !codeOk) {
    const error = new Error('verification link or code is invalid or expired');
    (error as Error & { status?: number }).status = 400;
    throw error;
  }
  await store.delete(match.email);
  return match;
}

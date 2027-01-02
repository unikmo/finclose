import {sessionStart,sessionRead,sessionEnd} from './host-store';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { NextRequest, NextResponse } from 'next/server';
import { realtimeDatabase } from './finclose-backend';

const scryptAsync = promisify(crypto.scrypt);
const SESSION_COOKIE = 'finclose_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export type FinbuksUser = {
  user_id: string;
  name: string;
  email: string;
  email_verified?: boolean;
};

function httpError(message: string, status: number) {
  const error = new Error(message);
  (error as Error & { status?: number }).status = status;
  return error;
}

function normalizedEmail(value: unknown) {
  const email = String(value || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError('valid email is required', 400);
  return email;
}

function normalizedName(value: unknown) {
  const name = String(value || '').trim();
  if (name.length < 2) throw httpError('name is required', 400);
  return name.slice(0, 120);
}

function normalizedPassword(value: unknown) {
  const password = String(value || '');
  if (password.length < 10) throw httpError('password must be at least 10 characters', 400);
  if (password.length > 256) throw httpError('password is too long', 400);
  return password;
}

export function emailKey(email: string) {
  return crypto.createHash('sha256').update(email).digest('hex');
}

export async function passwordHash(password: string, salt: string) {
  const derived = await scryptAsync(password, salt, 64) as Buffer;
  return derived.toString('base64url');
}

function setSessionCookie(response: NextResponse, user: FinbuksUser) {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: sessionStart(user.user_id,emailKey(user.email)),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  });
  return response;
}

export async function registerLabAccount(input: Record<string, unknown>) {
  const name = normalizedName(input.name);
  const email = normalizedEmail(input.email);
  const password = normalizedPassword(input.password);
  await limitAttempts('register',email);
  const key = emailKey(email);
  const db = realtimeDatabase();
  const ref = db.ref(`finclose_lab_users/${key}`);
  const existing = await ref.once('value');
  if (existing.exists()) throw httpError('an account already exists for this email', 409);

  const salt = crypto.randomBytes(18).toString('base64url');
  const now = Date.now();
  const user: FinbuksUser = { user_id: crypto.randomUUID(), name, email };
  const record = {
    ...user,
    password_hash: await passwordHash(password, salt),
    password_salt: salt,
    status: 'PENDING_VERIFICATION',
    email_verified: false,
    auth_mode: 'LAB_SCRYPT_SESSION',
    created_at: now,
    updated_at: now
  };
  const auditKey = db.ref('finclose_audit_events').push().key!;
  const inserted=await ref.transaction(previous=>previous?undefined:record);
  if(!inserted.committed)throw httpError('account unavailable',409);
  await db.ref().update({
    [`finclose_audit_events/${auditKey}`]: {
      event: 'LAB_ACCOUNT_REGISTERED',
      user_id: user.user_id,
      created_at: now
    }
  });
  const { issueVerification } = await import('./email-verification');
  const { notifyAdmin } = await import('./admin-alert');
  await issueVerification({ email, name, user_id: user.user_id });
  notifyAdmin({
    eventType: 'Registration',
    userName: name,
    userEmail: email,
    details: { mode: 'LAB', status: 'PENDING_VERIFICATION' },
    actionTaken: 'Account created pending email verification.'
  });
  return { ...user, email_verified: false };
}

export async function loginLabAccount(input: Record<string, unknown>) {
  const email = normalizedEmail(input.email);
  const password = normalizedPassword(input.password);
  await limitAttempts('login',email);
  const snap = await realtimeDatabase().ref(`finclose_lab_users/${emailKey(email)}`).once('value');
  if (!snap.exists()) throw httpError('email or password is incorrect', 401);
  const record = snap.val() as Record<string, unknown>;
  const expected = String(record.password_hash || '');
  const actual = await passwordHash(password, String(record.password_salt || ''));
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  if (!expected || a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw httpError('email or password is incorrect', 401);
  if (String(record.status || '') === 'PENDING_VERIFICATION' || record.email_verified === false) {
    throw httpError('verify your email before signing in', 403);
  }
  if (String(record.status || 'ACTIVE') !== 'ACTIVE') throw httpError('account is not active', 403);
  return {
    user_id: String(record.user_id),
    name: String(record.name || ''),
    email: String(record.email || email),
    email_verified: true
  } satisfies FinbuksUser;
}

export function accountResponse(user: FinbuksUser) {
  return setSessionCookie(NextResponse.json({ authenticated: true, user: { ...user, email_verified: user.email_verified === true } }), user);
}

export function logoutResponse(req?:NextRequest) {
  sessionEnd(req?.cookies.get(SESSION_COOKIE)?.value);
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({ name: SESSION_COOKIE, value: '', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 0 });
  return response;
}

export function currentUser(req: NextRequest) {
  return sessionRead(req.cookies.get(SESSION_COOKIE)?.value);
}

export function assertCustomerOrLab(req: NextRequest) {
  const user = currentUser(req);
  if (user) return { kind: 'customer' as const, user };
  const expected = process.env.FINCLOSE_LAB_TOKEN;
  const supplied = req.headers.get('x-finclose-lab-token');
  if (expected && supplied && supplied === expected) return { kind: 'lab' as const, user: null };
  throw httpError('sign in is required', 401);
}

export async function limitAttempts(action:string,email:string){
 const now=Date.now();
 const result=await realtimeDatabase().ref('account_limits/'+action+'/'+emailKey(email)).transaction(v=>{
  if(!v||v.until<=now)return {count:1,until:now+900000};
  if(v.count>=8)return undefined;
  return {...v,count:v.count+1};
 });
 if(!result.committed)throw httpError('Please try again later',429);
}

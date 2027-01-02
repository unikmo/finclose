import {csvWorkspace} from './host-store';
import crypto from 'node:crypto';
import {registerLabAccount,loginLabAccount,accountResponse,passwordHash,emailKey,limitAttempts} from './lab-auth';
import { NextRequest, NextResponse } from 'next/server';
import { realtimeDatabase } from './finclose-backend';
import { assertCustomerOrLab as assertLegacyCustomerOrLab, currentUser as currentLegacyUser, logoutResponse as legacyLogoutResponse } from './lab-auth';
import { assertRealDataReleaseCertified } from './pilot-release-gate';
import { assertRealDataRuntimeReady, isRealDataMode } from './runtime-mode';

export type ManagedUser = {
  user_id: string;
  name: string;
  email: string;
  email_verified: boolean;
  auth_mode: 'HOST_ACCOUNT_SESSION' | 'LAB_ACCOUNT_SESSION';
};

export type RequestIdentity =
  | { kind: 'customer'; user: ManagedUser }
  | { kind: 'lab'; user: null };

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

function normalizedPassword(value: unknown) {
  const password = String(value || '');
  if (password.length < 10) throw httpError('password must be at least 10 characters', 400);
  if (password.length > 256) throw httpError('password is too long', 400);
  return password;
}


async function guard(){
 if(isRealDataMode()){assertRealDataRuntimeReady();await assertRealDataReleaseCertified()}
}
export async function verifyOwner(email:string,id:string){
 await guard();
 const result=await realtimeDatabase().ref('finclose_lab_users/'+emailKey(email)).transaction(u=>
  u?.user_id===id&&u.status==='PENDING_VERIFICATION'?{...u,status:'ACTIVE',email_verified:true}:undefined);
 if(!result.committed)throw httpError('Verification unavailable',403);
}
export async function registerManagedAccount(input:Record<string,unknown>){
 await guard();
 const user=await registerLabAccount(input);
 return NextResponse.json({authenticated:false,verification_required:true,user});
}
export async function loginManagedAccount(input:Record<string,unknown>){
 await guard();const user=await loginLabAccount(input);
 if(process.env.FINCLOSE_RUNTIME_MODE==='PRODUCTION')csvWorkspace(user.user_id);
 return accountResponse(user);
}
export async function currentManagedUser(req:NextRequest):Promise<ManagedUser|null>{
 const user=currentLegacyUser(req);
 return user?{...user,email_verified:true,auth_mode:isRealDataMode()?'HOST_ACCOUNT_SESSION':'LAB_ACCOUNT_SESSION'}:null;
}
export async function logoutManagedResponse(req:NextRequest){return legacyLogoutResponse(req)}
export async function resendVerification(input:Record<string,unknown>){
 await guard();
 const email=normalizedEmail(input.email);
 await limitAttempts('resend',email);
 const u=(await realtimeDatabase().ref('finclose_lab_users/'+emailKey(email)).once('value')).val();
 if(u?.status==='PENDING_VERIFICATION'&&await passwordHash(normalizedPassword(input.password),u.password_salt)===u.password_hash){
  const {issueVerification}=await import('./email-verification');
  await issueVerification({email,user_id:u.user_id,name:u.name});
 }
 return NextResponse.json({accepted:true});
}
export async function requestPasswordReset(input:Record<string,unknown>){
 await guard();
 const email=normalizedEmail(input.email);
 await limitAttempts('reset',email);
 const ref=realtimeDatabase().ref('finclose_lab_users/'+emailKey(email));
 if(input.token!==undefined){
  const token=String(input.token);
  if(!/^[a-f0-9]{64}$/.test(token))throw httpError('Invalid link',400);
  const salt=crypto.randomBytes(18).toString('hex');
  const hash=await passwordHash(normalizedPassword(input.password),salt);
  const result=await ref.transaction(u=>{
   if(u?.status!=='ACTIVE'||!u.reset||u.reset.expires<=Date.now()||u.reset.digest!==emailKey(token))return;
   return {...u,reset:null,password_hash:hash,password_salt:salt,epoch:(u.epoch||0)+1};
  });
  if(!result.committed)throw httpError('Invalid or expired link',400);
  return NextResponse.json({reset:true});
 }
 const {sendMail,mailConfigured}=await import('./mailer');
 if(!mailConfigured())throw httpError('Account mail unavailable',503);
 const token=crypto.randomBytes(32).toString('hex');
 const issued=await ref.transaction(u=>u?.status==='ACTIVE'&&u.email_verified===true?
  {...u,reset:{digest:emailKey(token),expires:Date.now()+900000}}:undefined);
 if(issued.committed){
  const sent=await sendMail({to:email,subject:'Reset your Finbuks password',
   text:'Use this single-use link within 15 minutes. https://finbuks.com/reset-password#'+token});
  if(!sent.ok)throw httpError('Account mail unavailable',503);
 }
 return NextResponse.json({accepted:true});
}
export async function authenticateRequest(req: NextRequest): Promise<RequestIdentity> {
  if (!isRealDataMode()) {
    const legacy = assertLegacyCustomerOrLab(req);
    if (legacy.kind === 'lab') return { kind: 'lab', user: null };
    return {
      kind: 'customer',
      user: { ...legacy.user, email_verified: legacy.user.email_verified === true, auth_mode: 'LAB_ACCOUNT_SESSION' }
    };
  }
  assertRealDataRuntimeReady();
  await assertRealDataReleaseCertified();
  const user = await currentManagedUser(req);
  if (!user) throw httpError('sign in is required', 401);
  if (!user.email_verified) throw httpError('verify your email before using real financial data in Finbuks', 403);
  return { kind: 'customer', user };
}

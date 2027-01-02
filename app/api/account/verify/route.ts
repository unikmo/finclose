import {productionGuard} from '../../../../lib/production-guard';
import { NextRequest, NextResponse } from 'next/server';
import { consumeVerification } from '../../../../lib/email-verification';
import { activateVerifiedAccount } from '../../../../lib/account-activation';
import { statusFor } from '../../../../lib/finclose-backend';

export async function POST(req: NextRequest) {
  const denied=await productionGuard('account/verify',req);
  if(denied)return denied;
  try {
    const body = await req.json();
    const verified = await consumeVerification(body);
    return await activateVerifiedAccount(verified);
  } catch (error) {
    return NextResponse.json({ detail: (error as Error).message }, { status: statusFor(error) });
  }
}

export async function GET(req: NextRequest) {
  const denied=await productionGuard('account/verify',req);
  if(denied)return denied;
  try {
    const token = req.nextUrl.searchParams.get('token') || '';
    const email = req.nextUrl.searchParams.get('email') || '';
    const verified = await consumeVerification({ token, email });
    return await activateVerifiedAccount(verified);
  } catch (error) {
    return NextResponse.json({ detail: (error as Error).message }, { status: statusFor(error) });
  }
}

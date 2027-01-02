import {productionGuard} from '../../../../lib/production-guard';
import { NextRequest, NextResponse } from 'next/server';
import { resendVerification } from '../../../../lib/managed-auth';
import { statusFor } from '../../../../lib/finclose-backend';
import { isRealDataMode } from '../../../../lib/runtime-mode';
import { issueVerification } from '../../../../lib/email-verification';

export async function POST(req: NextRequest) {
  const denied=await productionGuard('account/verification',req);
  if(denied)return denied;
  try {
    const body = await req.json();
    return await resendVerification(body);
  } catch (error) {
    return NextResponse.json({ detail: (error as Error).message }, { status: statusFor(error) });
  }
}

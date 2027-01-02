import {productionGuard} from '../../../../lib/production-guard';
import { NextRequest, NextResponse } from 'next/server';
import { requestPasswordReset } from '../../../../lib/managed-auth';
import { statusFor } from '../../../../lib/finclose-backend';
import { isRealDataMode } from '../../../../lib/runtime-mode';

export async function POST(req: NextRequest) {
  const denied=await productionGuard('account/password-reset',req);
  if(denied)return denied;
  try {
    return await requestPasswordReset(await req.json());
  } catch (error) {
    return NextResponse.json({ detail: (error as Error).message }, { status: statusFor(error) });
  }
}

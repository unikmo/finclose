import { NextRequest, NextResponse } from 'next/server';
import { registerLabAccount } from '../../../../lib/lab-auth';
import { registerManagedAccount } from '../../../../lib/managed-auth';
import { statusFor } from '../../../../lib/finclose-backend';
import { ensureFirebaseWebClientConfig } from '../../../../lib/firebase-web-config-discovery';
import { isRealDataMode } from '../../../../lib/runtime-mode';

export async function POST(req: NextRequest) {
  try {
    if (isRealDataMode()) {
      await ensureFirebaseWebClientConfig();
      return await registerManagedAccount(await req.json());
    }
    const user = await registerLabAccount(await req.json());
    return NextResponse.json({ authenticated: false, verification_required: true, user });
  } catch (error) {
    return NextResponse.json({ detail: (error as Error).message }, { status: statusFor(error) });
  }
}

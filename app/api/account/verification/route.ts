import { NextRequest, NextResponse } from 'next/server';
import { resendVerification } from '../../../../lib/managed-auth';
import { statusFor } from '../../../../lib/finclose-backend';
import { ensureFirebaseWebClientConfig } from '../../../../lib/firebase-web-config-discovery';
import { isRealDataMode } from '../../../../lib/runtime-mode';
import { issueVerification } from '../../../../lib/email-verification';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (isRealDataMode()) {
      await ensureFirebaseWebClientConfig();
      return await resendVerification(body);
    }
    const email = String(body.email || '').trim().toLowerCase();
    const name = String(body.name || email);
    await issueVerification({ email, name, user_id: String(body.user_id || email) });
    return NextResponse.json({ accepted: true, verification_required: true });
  } catch (error) {
    return NextResponse.json({ detail: (error as Error).message }, { status: statusFor(error) });
  }
}

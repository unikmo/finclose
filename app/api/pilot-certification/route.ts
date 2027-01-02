import {productionGuard} from '../../../lib/production-guard';
import { NextRequest, NextResponse } from 'next/server';
import { assertLabToken, statusFor } from '../../../lib/finclose-backend';
import { getLatestReleaseBoundPilotCertification, runReleaseBoundPilotCertification } from '../../../lib/pilot-certification-release';
import { PILOT_CERTIFICATION_VERSION } from '../../../lib/release-version';
import { runtimeMode } from '../../../lib/runtime-mode';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const denied=await productionGuard('pilot-certification',req);
  if(denied)return denied;
  try {
    assertLabToken(req);
    const report = await getLatestReleaseBoundPilotCertification();
    return NextResponse.json({ certification_version: PILOT_CERTIFICATION_VERSION, report });
  } catch (error) {
    return NextResponse.json({ detail: (error as Error).message }, { status: statusFor(error) });
  }
}

export async function POST(req: NextRequest) {
  const denied=await productionGuard('pilot-certification',req);
  if(denied)return denied;
  try {
    assertLabToken(req);
    if (runtimeMode() !== 'LAB') {
      return NextResponse.json({ detail: 'pilot certification must run while Finbuks remains in LAB; do not use certification to justify an already-active real-data mode' }, { status: 409 });
    }
    return NextResponse.json(await runReleaseBoundPilotCertification());
  } catch (error) {
    return NextResponse.json({ detail: (error as Error).message }, { status: statusFor(error) });
  }
}

import { NextResponse } from 'next/server';
import { publicRuntimeProfile } from '../../../lib/runtime-mode';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    ...publicRuntimeProfile(),
  });
}

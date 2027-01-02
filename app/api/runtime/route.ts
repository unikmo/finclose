import {productionGuard} from '../../../lib/production-guard';
import { NextResponse } from 'next/server';
import { publicRuntimeProfile } from '../../../lib/runtime-mode';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied=await productionGuard('runtime');
  if(denied)return denied;
  return NextResponse.json({
    ...publicRuntimeProfile(),
  });
}

import {productionGuard} from '../../../lib/production-guard';
import { NextResponse } from 'next/server';
import { publicRuntimeProfile } from '../../../lib/runtime-mode';

export const dynamic = 'force-dynamic';

export async function GET(req:Request) {
  const denied=await productionGuard('runtime',req);
  if(denied)return denied;
  return NextResponse.json({
    ...publicRuntimeProfile(),
  });
}

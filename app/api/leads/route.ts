import {productionGuard} from '../../../lib/production-guard';
import { NextRequest, NextResponse } from 'next/server';
import { acceptLead, normalizeLead } from '../../../lib/lead-intake';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function isSameOrigin(req: NextRequest) {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const denied=await productionGuard('leads',req);
  if(denied)return denied;
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 });
  const raw = await req.text();
  if (raw.length > 4000) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (String(body.website || '').trim()) return NextResponse.json({ ok: true });
  try {
    return NextResponse.json(acceptLead(normalizeLead(body)));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: (error as { status?: number }).status || 400 });
  }
}

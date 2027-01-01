import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const APEX_HOST = 'finbuks.com';

function requestHost(request: NextRequest) {
  const forwarded = request.headers.get('x-forwarded-host');
  const host = (forwarded || request.headers.get('host') || '').split(',')[0].trim().toLowerCase();
  return host.split(':')[0];
}

export function middleware(request: NextRequest) {
  const host = requestHost(request);
  if (host === `www.${APEX_HOST}`) {
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.host = APEX_HOST;
    url.port = '';
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|brand/).*)']
};

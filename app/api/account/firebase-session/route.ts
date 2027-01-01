import {NextResponse} from 'next/server';
export function POST(){return NextResponse.json({detail:'External token exchange retired. Use account login.'},{status:410})}

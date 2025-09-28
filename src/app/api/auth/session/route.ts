
import { type NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/firebase-admin';

// This is required to use 'firebase-admin' in middleware
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const idToken = body.token;
    if (!idToken) {
        return new NextResponse(JSON.stringify({ error: 'ID token is required' }), { status: 400 });
    }
    
    const expiresIn = 60 * 60 * 24 * 7 * 1000; // 7 days
    const sessionCookie = await auth.createSessionCookie(idToken, { expiresIn });

    const options = {
        name: 'session',
        value: sessionCookie,
        maxAge: expiresIn,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
    };

    const response = new NextResponse(JSON.stringify({ status: 'success' }), { status: 200 });
    response.cookies.set(options);

    return response;

  } catch (error) {
    console.error('Session login error:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}


export async function DELETE(req: NextRequest) {
    const options = {
        name: 'session',
        value: '',
        maxAge: -1,
    };
    const response = new NextResponse(JSON.stringify({ status: 'success' }), { status: 200 });
    response.cookies.set(options);
    return response;
}

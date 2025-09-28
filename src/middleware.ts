import { type NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/firebase-admin';

// This is required to use 'firebase-admin' in middleware
export const runtime = 'nodejs';

// TODO: Add any routes that should be accessible without authentication
const PUBLIC_ROUTES = ['/login', '/register'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public routes
  if (PUBLIC_ROUTES.some(path => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Allow static files and image optimization
  if (pathname.startsWith('/_next/') || pathname.startsWith('/static/') || pathname.includes('.')) {
    return NextResponse.next();
  }

  const sessionCookie = req.cookies.get('session')?.value;

  if (!sessionCookie) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  try {
    // Verify the session cookie
    await auth.verifySessionCookie(sessionCookie, true);
    return NextResponse.next();
  } catch (error) {
    // Session cookie is invalid, redirect to login
    const response = NextResponse.redirect(new URL('/login', req.url));
    // Clear the invalid cookie
    response.cookies.delete('session');
    return response;
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

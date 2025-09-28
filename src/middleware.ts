
import { type NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/firebase-admin';

export const runtime = 'nodejs';

const PUBLIC_ROUTES = ['/login', '/register'];
// Add api routes to public routes to allow session management
const API_AUTH_ROUTES = ['/api/auth/session'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPublicRoute = PUBLIC_ROUTES.some(path => pathname.startsWith(path));
  const isApiAuthRoute = API_AUTH_ROUTES.some(path => pathname.startsWith(path));

  // Allow public and API auth routes
  if (isPublicRoute || isApiAuthRoute) {
    return NextResponse.next();
  }

  // Allow static files and image optimization
  if (pathname.startsWith('/_next/') || pathname.startsWith('/static/') || pathname.includes('.')) {
    return NextResponse.next();
  }

  const sessionCookie = req.cookies.get('session')?.value;

  if (!sessionCookie) {
    if (req.method === 'GET') {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    return new NextResponse('Unauthorized', { status: 401 });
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
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

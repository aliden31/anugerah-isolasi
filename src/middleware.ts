
import { type NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|login|register|api/auth).*)'],
};

export async function middleware(req: NextRequest) {
  const sessionCookie = req.cookies.get('session')?.value;

  if (!sessionCookie) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // The verification logic is now implicitly handled by the protected pages/routes
  // themselves which would fail if the session is invalid.
  // A more robust solution can be to have an API endpoint to verify the cookie.
  // For now, we trust the presence of the cookie.
  return NextResponse.next();
}

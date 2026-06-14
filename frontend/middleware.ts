import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  const { pathname } = request.nextUrl;

  console.log(`[MIDDLEWARE] Path: ${pathname} | Token exists: ${!!token}`);

  // Define public routes
  const isPublicRoute = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isApiRoute = pathname.startsWith('/api');
  const isStaticRoute = pathname.startsWith('/_next') || pathname === '/favicon.ico' || pathname.startsWith('/logo.png') || pathname.startsWith('/auth-bg.png');

  // Skip middleware for API and static files
  if (isApiRoute || isStaticRoute) {
    return NextResponse.next();
  }

  console.log(`[MIDDLEWARE] Path: ${pathname} | isPublic: ${isPublicRoute} | Token: ${!!token}`);

  // If no token and not on a public route, redirect to login
  if (!token && !isPublicRoute) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // If token exists and trying to access login/register, redirect to dashboard
  if (token && isPublicRoute) {
    const dashboardUrl = new URL('/', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|logo.png|auth-bg.png).*)'],
};

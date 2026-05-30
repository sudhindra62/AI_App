/**
 * middleware.ts — AppForge AI Edge Middleware
 *
 * ARCHITECTURE NOTE:
 * Runs at the Vercel Edge (before every request, globally distributed).
 * This is the FIRST line of defense for authentication and RBAC.
 *
 * ⚠️ EDGE COMPATIBILITY:
 * This file runs in the Edge Runtime — no Node.js APIs, no Prisma, no bcrypt.
 * Authentication check uses the JWT cookie directly (no DB query).
 * Full user data (role etc.) is embedded in the JWT from auth.ts callbacks.
 *
 * Route Protection Matrix:
 * ┌─────────────────────────┬──────────┬────────────────┐
 * │ Route Pattern           │ Auth     │ Min Role       │
 * ├─────────────────────────┼──────────┼────────────────┤
 * │ /                       │ Public   │ None           │
 * │ /login, /register       │ Public   │ None           │
 * │ /api/auth/*             │ Public   │ None           │
 * │ /api/health             │ Public   │ None           │
 * │ /dashboard/*            │ Required │ USER           │
 * │ /apps/*                 │ Required │ USER           │
 * │ /settings/*             │ Required │ USER           │
 * │ /import/*               │ Required │ USER           │
 * │ /admin/*                │ Required │ ADMIN          │
 * │ /api/*  (protected)     │ Required │ USER           │
 * └─────────────────────────┴──────────┴────────────────┘
 *
 * @see src/modules/auth/auth.ts for JWT callback that populates role
 * @see docs/auth/AUTH_MODULE.md for full RBAC documentation
 */

import { auth } from '@/modules/auth/auth';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { UserRole } from '@/modules/auth/types/auth.types';
import { ROLE_HIERARCHY } from '@/modules/auth/types/auth.types';

// ─── Route Definitions ────────────────────────────────────────────────────────

/** Routes accessible without authentication */
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
  '/error',
];

/** Route prefixes accessible without authentication */
const PUBLIC_PREFIXES = [
  '/api/auth',   // NextAuth API routes
  '/api/health', // Health check
  '/_next',      // Next.js internal
  '/public',     // Static assets
];

/** Routes requiring ADMIN role minimum */
const ADMIN_PREFIXES = [
  '/admin',
  '/api/admin',
];

// ─── Middleware ───────────────────────────────────────────────────────────────

export default auth((req: NextRequest & { auth: any }) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isAuthenticated = !!session?.user;
  const userRole: UserRole | undefined = session?.user?.role;

  // ── 1. Allow public routes ──────────────────────────────────────
  if (isPublicRoute(pathname)) {
    // Redirect authenticated users away from auth pages
    if (isAuthenticated && isAuthPage(pathname)) {
      return NextResponse.redirect(new URL('/dashboard', req.nextUrl));
    }
    return NextResponse.next();
  }

  // ── 2. Require authentication ───────────────────────────────────
  if (!isAuthenticated) {
    const loginUrl = new URL('/login', req.nextUrl);
    // Preserve the intended destination for post-login redirect
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── 3. Check account is active ──────────────────────────────────
  if (session?.user?.isActive === false) {
    const errorUrl = new URL('/error', req.nextUrl);
    errorUrl.searchParams.set('error', 'AccessDenied');
    return NextResponse.redirect(errorUrl);
  }

  // ── 4. Enforce role-based access for admin routes ───────────────
  if (ADMIN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    const hasAdminAccess = hasMinRole(userRole, 'ADMIN');
    if (!hasAdminAccess) {
      // API requests: return 403 JSON
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Forbidden', message: 'Insufficient permissions' },
          { status: 403 }
        );
      }
      // Page requests: redirect to dashboard
      return NextResponse.redirect(new URL('/dashboard', req.nextUrl));
    }
  }

  // ── 5. Add security headers ─────────────────────────────────────
  const response = NextResponse.next();
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (isAuthenticated) {
    response.headers.set('X-User-Id', session.user.id);
    response.headers.set('X-User-Role', userRole ?? 'USER');
  }

  return response;
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isPublicRoute(pathname: string): boolean {
  return (
    PUBLIC_ROUTES.includes(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

function isAuthPage(pathname: string): boolean {
  return ['/login', '/register'].includes(pathname);
}

function hasMinRole(userRole: UserRole | undefined, minRole: UserRole): boolean {
  if (!userRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[minRole];
}

// ─── Matcher ──────────────────────────────────────────────────────────────────

export const config = {
  matcher: [
    /*
     * Match all paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, manifest.json (browser assets)
     * - Public image/icon folders
     */
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|icons|images).*)',
  ],
};

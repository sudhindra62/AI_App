/**
 * api/auth/[...nextauth]/route.ts — NextAuth API Route Handler
 *
 * ARCHITECTURE NOTE:
 * This is the NextAuth v5 catch-all handler.
 * It mounts the GET and POST handlers from the auth module.
 *
 * Routes handled:
 *   GET  /api/auth/session         → Returns current session
 *   GET  /api/auth/providers       → Returns available providers
 *   GET  /api/auth/csrf            → Returns CSRF token
 *   GET  /api/auth/callback/*      → OAuth callback handlers
 *   POST /api/auth/signin/*        → Sign-in handlers
 *   POST /api/auth/signout         → Sign-out handler
 *
 * @see src/modules/auth/auth.ts for full NextAuth configuration
 */

export { GET, POST } from '@/modules/auth/auth';

// Force dynamic rendering — auth routes must never be cached
export const dynamic = 'force-dynamic';

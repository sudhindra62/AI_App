/**
 * auth.ts — NextAuth v5 Main Configuration
 *
 * ARCHITECTURE NOTE:
 * This is the SINGLE source of truth for NextAuth configuration.
 * It exports the four primary NextAuth exports:
 *   - handlers: { GET, POST } → mounted at /api/auth/[...nextauth]/route.ts
 *   - auth:     callable in Server Components, Server Actions, API Routes
 *   - signIn:   server-side sign-in trigger
 *   - signOut:  server-side sign-out trigger
 *
 * ⚠️ EDGE COMPATIBILITY:
 * This file imports Prisma + bcryptjs (Node.js-only modules).
 * DO NOT import this file in middleware.ts — use auth.config.ts instead.
 *
 * Provider Strategy:
 *   1. Google OAuth   → social login (GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET)
 *   2. GitHub OAuth   → social login (GITHUB_CLIENT_ID + GITHUB_CLIENT_SECRET)
 *   3. Credentials    → email/password (bcrypt verified against Prisma User)
 *
 * Session Strategy: JWT (stateless, edge-friendly for reads)
 *   - JWT stores: userId, email, name, image, role, isActive, sessionValidSince
 *   - Session cookie: HTTP-only, SameSite=lax, Secure in production
 *
 * Logout Everywhere:
 *   - revokeAllSessions() bumps user.updatedAt
 *   - JWT callback checks token.iat >= user.updatedAt
 *   - Stale tokens are rejected → user is forced to re-login
 *
 * @see src/modules/auth/services/auth.service.ts for credential validation
 * @see src/modules/auth/services/session.service.ts for logout-everywhere
 * @see docs/auth/AUTH_MODULE.md for full documentation
 */

import NextAuth from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import CredentialsProvider from 'next-auth/providers/credentials';

import { prisma } from '@/database/client';
import { authenticateWithCredentials, handleOAuthSignIn } from './services/auth.service';
import { isSessionValid } from './services/session.service';
import { loginSchema } from './validators/login.validator';
import type { UserRole } from './types/auth.types';
import { ROUTES } from '@/shared/constants/routes';

// ─── NextAuth Configuration ───────────────────────────────────────────────────

export const { handlers, auth, signIn, signOut } = NextAuth({
  // ── Adapter ────────────────────────────────────────────────────────────────
  // PrismaAdapter handles Account, Session, VerificationToken tables.
  // Since we use JWT strategy, it mainly manages OAuth account linking.
  adapter: PrismaAdapter(prisma),

  // ── Session Strategy ───────────────────────────────────────────────────────
  // JWT: stateless, no DB session reads on every request, edge-compatible
  // Database: would require DB read on every auth check (slower, but revocable)
  session: {
    strategy: 'jwt',
    // 30 days default, or 1 day if rememberMe=false (handled client-side via cookie)
    maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
  },

  // ── Auth Pages ─────────────────────────────────────────────────────────────
  pages: {
    signIn: ROUTES.AUTH.LOGIN,
    error: ROUTES.AUTH.ERROR,
    newUser: ROUTES.DASHBOARD.HOME,
  },

  // ── Providers ──────────────────────────────────────────────────────────────
  providers: [
    // ── Google OAuth ─────────────────────────────────────────────────────────
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          // Request offline access for refresh tokens
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    }),

    // ── GitHub OAuth ──────────────────────────────────────────────────────────
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),

    // ── Credentials (Email + Password) ────────────────────────────────────────
    CredentialsProvider({
      id: 'credentials',
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'you@example.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // 1. Validate input shape with Zod
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        // 2. Authenticate against database
        const user = await authenticateWithCredentials(
          parsed.data.email,
          parsed.data.password
        );

        return user; // null = reject, object = accept
      },
    }),
  ],

  // ── Callbacks ──────────────────────────────────────────────────────────────
  callbacks: {
    /**
     * signIn: Called after OAuth/Credentials authentication.
     * Return true to allow, false to block.
     */
    async signIn({ user, account }) {
      // Block suspended accounts
      if (!user.email) return false;

      // For OAuth providers: run additional checks
      if (account?.provider !== 'credentials') {
        return handleOAuthSignIn(user.email, account?.provider ?? 'unknown');
      }

      // Credentials users were fully validated in authorize()
      return true;
    },

    /**
     * jwt: Called when a JWT is created/updated.
     * Runs on: sign in, session update, and every request (if trigger=update).
     *
     * Security: On each call, verify the token hasn't been revoked via
     * the session invalidation mechanism (updatedAt check).
     */
    async jwt({ token, user, trigger, session }) {
      // ── Initial Sign In ──────────────────────────────────────────
      // `user` is only available on the first call (after authorize/OAuth)
      if (user) {
        // Fetch full user from DB to get role (OAuth users may not have role yet)
        const dbUser = await prisma.user.findFirst({
          where: { email: user.email!, deletedAt: null },
        });

        if (!dbUser || !dbUser.isActive) {
          // Suspend the token — will be caught in session callback
          return { ...token, isActive: false };
        }

        token.id = dbUser.id;
        token.email = dbUser.email;
        token.name = dbUser.name;
        token.image = dbUser.image;
        token.role = dbUser.role as UserRole;
        token.isActive = dbUser.isActive;
        token.sessionValidSince = dbUser.updatedAt.toISOString();
      }

      // ── Session Update (from useSession().update()) ─────────────
      if (trigger === 'update' && session?.user) {
        token.name = session.user.name ?? token.name;
        token.image = session.user.image ?? token.image;
      }

      // ── Session Validity Check (Logout Everywhere) ───────────────
      // On every subsequent request, validate token is still active.
      // Skip on initial sign-in (token.id may not be set yet).
      if (token.id && token.iat) {
        const dbUser = await prisma.user.findFirst({
          where: { id: token.id, deletedAt: null },
          select: { isActive: true, updatedAt: true },
        });

        // User deleted or suspended
        if (!dbUser || !dbUser.isActive) {
          return { ...token, isActive: false };
        }

        // Token was issued before the last session revocation — force re-login
        if (!isSessionValid(token.iat as number, dbUser.updatedAt)) {
          // Return null-like token — NextAuth will delete the session cookie
          return null as any;
        }
      }

      return token;
    },

    /**
     * session: Builds the session object sent to the client.
     * Maps JWT token fields to session.user.
     */
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name;
        session.user.image = token.image as string | null | undefined;
        session.user.role = token.role as UserRole;
        session.user.isActive = token.isActive as boolean;
      }
      return session;
    },

    /**
     * redirect: Called after sign in/out to determine redirect URL.
     */
    async redirect({ url, baseUrl }) {
      // Allow relative URLs
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      // Allow same-origin URLs
      if (new URL(url).origin === baseUrl) return url;
      // Default: redirect to dashboard
      return `${baseUrl}${ROUTES.DASHBOARD.HOME}`;
    },
  },

  // ── Events ────────────────────────────────────────────────────────────────
  // Lightweight hooks for side effects (no return value changes behavior)
  events: {
    async signOut(event: any) {
      // NextAuth v5 may provide either `token` or `session` depending on context.
      const token = event?.token ?? event?.session ?? null;
      const userId = token?.id ?? token?.user?.id;
      const userEmail = token?.email ?? token?.user?.email;
      if (userId) {
        // Audit log for signout
        await prisma.auditLog.create({
          data: {
            userId: userId as string,
            userEmail: userEmail as string,
            action: 'LOGOUT',
            resourceType: 'User',
            resourceId: userId as string,
            success: true,
          },
        });
      }
    },
    async createUser({ user }) {
      // New OAuth user created — set default role
      if (user.id) {
        await prisma.user.update({
          where: { id: user.id },
          data: { role: 'USER', isActive: true },
        });
      }
    },
  },

  // ── Debug ────────────────────────────────────────────────────────────────
  debug: process.env.NODE_ENV === 'development',
});

  // Re-export HTTP method handlers for App Router route file compatibility
  export const { GET, POST } = handlers;

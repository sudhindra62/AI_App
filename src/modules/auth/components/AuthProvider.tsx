'use client';

/**
 * AuthProvider.tsx — NextAuth SessionProvider Wrapper
 *
 * Wraps the app with NextAuth's SessionProvider.
 * Must be a Client Component (SessionProvider uses React Context).
 * Place in the root layout to make session available everywhere.
 *
 * Usage in src/app/layout.tsx:
 *   <AuthProvider session={session}>
 *     {children}
 *   </AuthProvider>
 */

import { SessionProvider } from 'next-auth/react';
import type { Session } from 'next-auth';

interface AuthProviderProps {
  children: React.ReactNode;
  session?: Session | null;
}

export function AuthProvider({ children, session }: AuthProviderProps) {
  return (
    <SessionProvider
      session={session}
      // Refetch session every 5 minutes to catch role changes
      refetchInterval={5 * 60}
      refetchOnWindowFocus={true}
    >
      {children}
    </SessionProvider>
  );
}

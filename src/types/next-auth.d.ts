/**
 * next-auth.d.ts — NextAuth Type Augmentation
 *
 * ARCHITECTURE NOTE:
 * Extends NextAuth's default types with AppForge AI fields.
 * This file is auto-loaded by TypeScript via tsconfig.json.
 * After this augmentation, session.user.role is fully typed everywhere.
 *
 * @see src/modules/auth/types/auth.types.ts
 */

import type { UserRole } from '@/modules/auth/types/auth.types';
import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  /**
   * Augment the Session.user object.
   * Available via: const session = await auth(); session.user.role
   */
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: UserRole;
      isActive: boolean;
      emailVerified?: Date | null;
    };
  }

  /**
   * Augment the User object returned by authorize() and OAuth callbacks.
   */
  interface User {
    id?: string;
    role?: UserRole;
    isActive?: boolean;
  }
}

declare module 'next-auth/jwt' {
  /**
   * Augment the JWT token stored in the HTTP-only cookie.
   */
  interface JWT {
    id: string;
    role: UserRole;
    isActive: boolean;
    sessionValidSince?: string;
  }
}

/**
 * login.action.ts — Server Action: Login with Credentials
 *
 * ARCHITECTURE NOTE:
 * Server Actions are the preferred way to handle form submissions in Next.js 15.
 * This action is called directly from LoginForm via form action or onClick.
 * It uses the NextAuth signIn() function which handles the full auth flow.
 *
 * @see src/modules/auth/components/LoginForm.tsx
 */
'use server';

import { signIn } from '@/modules/auth/auth';
import { AuthError } from 'next-auth';
import { loginSchema } from '../validators/login.validator';
import type { AuthActionResult } from '../types/auth.types';
import { ROUTES } from '@/shared/constants/routes';

/**
 * Authenticate a user with email and password.
 * Returns success (redirects to dashboard) or an error message.
 */
export async function loginAction(
  _prevState: AuthActionResult,
  formData: FormData
): Promise<AuthActionResult> {
  // 1. Extract and validate form fields
  const raw = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    rememberMe: formData.get('rememberMe') === 'on',
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid email or password format.',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // 2. Attempt sign-in
  try {
    await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: ROUTES.DASHBOARD.HOME,
    });

    return { success: true, data: undefined };
  } catch (error) {
    // NextAuth throws a redirect — don't swallow it
    if (error instanceof Error && error.message === 'NEXT_REDIRECT') {
      throw error;
    }

    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return {
            success: false,
            error: 'Invalid email or password. Please try again.',
          };
        case 'AccessDenied':
          return {
            success: false,
            error: 'Your account has been suspended. Contact support.',
          };
        default:
          return {
            success: false,
            error: 'An authentication error occurred. Please try again.',
          };
      }
    }

    console.error('[loginAction] Unexpected error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
}

/**
 * Sign in with an OAuth provider (Google or GitHub).
 * Called from OAuthButtons component.
 */
export async function oauthLoginAction(provider: 'google' | 'github'): Promise<void> {
  await signIn(provider, { redirectTo: ROUTES.DASHBOARD.HOME });
}

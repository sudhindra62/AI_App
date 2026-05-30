/**
 * register.action.ts — Server Action: User Registration
 */
'use server';

import { registerUser } from '../services/auth.service';
import { registerSchema } from '../validators/register.validator';
import { signIn } from '@/modules/auth/auth';
import type { AuthActionResult } from '../types/auth.types';
import { ROUTES } from '@/shared/constants/routes';

/**
 * Register a new user account, then automatically sign them in.
 */
export async function registerAction(
  _prevState: AuthActionResult,
  formData: FormData
): Promise<AuthActionResult> {
  const raw = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  };

  // 1. Validate
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // 2. Create user
  const result = await registerUser(parsed.data);
  if (!result.success) return result;

  // 3. Auto sign-in after registration
  try {
    await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: ROUTES.DASHBOARD.HOME,
    });
  } catch (error) {
    // Rethrow redirect errors
    if (error instanceof Error && error.message === 'NEXT_REDIRECT') throw error;
    // Sign-in failed — redirect to login
    return { success: true, data: undefined, message: 'Account created! Please sign in.' };
  }

  return { success: true, data: undefined };
}

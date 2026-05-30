/**
 * profile.action.ts — Server Action: User Profile Management
 */
'use server';

import { auth } from '@/modules/auth/auth';
import { updateUserProfile } from '../services/auth.service';
import { profileUpdateSchema } from '../validators/profile.validator';
import type { AuthActionResult, AuthUser } from '../types/auth.types';

/**
 * Update the current user's profile.
 * Handles name, bio, image, and password changes.
 */
export async function updateProfileAction(
  _prevState: AuthActionResult<{ user: AuthUser }>,
  formData: FormData
): Promise<AuthActionResult<{ user: AuthUser }>> {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: 'Not authenticated.' };
  }

  const raw = {
    name: formData.get('name') as string | undefined,
    bio: formData.get('bio') as string | undefined,
    image: formData.get('image') as string | undefined,
    currentPassword: formData.get('currentPassword') as string | undefined,
    newPassword: formData.get('newPassword') as string | undefined,
    confirmNewPassword: formData.get('confirmNewPassword') as string | undefined,
  };

  // Remove undefined/empty fields
  const cleaned = Object.fromEntries(
    Object.entries(raw).filter(([, v]) => v !== undefined && v !== '')
  );

  const parsed = profileUpdateSchema.safeParse(cleaned);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  return updateUserProfile(session.user.id, parsed.data);
}

/**
 * Delete the current user's account (soft delete).
 */
export async function deleteAccountAction(): Promise<AuthActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: 'Not authenticated.' };

  const { prisma } = await import('@/database/client');

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      deletedAt: new Date(),
      isActive: false,
      email: `deleted_${Date.now()}_${session.user.email}`, // Free up email for reuse
    },
  });

  const { signOut } = await import('@/modules/auth/auth');
  await signOut({ redirectTo: '/' });

  return { success: true, data: undefined };
}

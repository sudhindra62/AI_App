/**
 * profile.validator.ts — Profile Update Zod Schema
 */
import { z } from 'zod';

export const profileUpdateSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be under 100 characters')
      .trim()
      .optional(),
    bio: z
      .string()
      .max(500, 'Bio must be under 500 characters')
      .trim()
      .optional(),
    image: z
      .string()
      .url('Must be a valid URL')
      .optional()
      .or(z.literal('')),
    // Password change — only validated if currentPassword is provided
    currentPassword: z.string().optional(),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be under 72 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Must contain at least one number')
      .optional()
      .or(z.literal('')),
    confirmNewPassword: z.string().optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      // If changing password: all three password fields are required
      if (data.newPassword && data.newPassword.length > 0) {
        return !!data.currentPassword && data.newPassword === data.confirmNewPassword;
      }
      return true;
    },
    {
      message: 'Passwords do not match or current password is missing',
      path: ['confirmNewPassword'],
    }
  );

export type ProfileUpdateSchema = z.infer<typeof profileUpdateSchema>;

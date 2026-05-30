'use client';

/**
 * UserProfileForm.tsx — Edit Profile Form
 *
 * Allows users to update name, bio, avatar, and change password.
 * Uses React 19 useActionState with updateProfileAction Server Action.
 */

import { useActionState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { updateProfileAction } from '../actions/profile.action';
import { logoutEverywhereAction } from '../actions/logout.action';
import type { AuthActionResult, AuthUser } from '../types/auth.types';

const initialState: AuthActionResult<{ user: AuthUser }> = { success: false, error: '' };

export function UserProfileForm() {
  const { user, update } = useAuth();
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);

  // Refresh session after successful profile update
  useEffect(() => {
    if (state.success) {
      update({ user: (state as any).data?.user });
    }
  }, [state.success, (state as any).data, update]);

  if (!user) return null;

  return (
    <div className="profile-form">
      {/* Success Message */}
      {state.success && (
        <div className="profile-alert profile-alert--success" role="alert">
          ✅ {state.message ?? 'Profile updated successfully!'}
        </div>
      )}

      {/* Error Message */}
      {!state.success && state.error && (
        <div className="profile-alert profile-alert--error" role="alert">
          ⚠️ {state.error}
        </div>
      )}

      <form action={formAction} className="profile-form__fields">
        {/* Avatar Section */}
        <div className="profile-section">
          <h3 className="profile-section__title">Profile Photo</h3>
          <div className="profile-avatar-section">
            {user.image ? (
              <img src={user.image} alt={user.name ?? 'Avatar'} className="profile-avatar" />
            ) : (
              <div className="profile-avatar profile-avatar--placeholder">
                {(user.name ?? user.email)[0].toUpperCase()}
              </div>
            )}
            <div className="profile-avatar-info">
              <p className="profile-avatar-info__role">
                <span className={`role-badge role-badge--${user.role.toLowerCase()}`}>
                  {user.role}
                </span>
              </p>
              <p className="profile-avatar-info__email">{user.email}</p>
            </div>
          </div>
          <div className="profile-field">
            <label htmlFor="profile-image" className="profile-field__label">Avatar URL</label>
            <input
              id="profile-image"
              name="image"
              type="url"
              defaultValue={user.image ?? ''}
              placeholder="https://example.com/avatar.jpg"
              className="profile-field__input"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Personal Info */}
        <div className="profile-section">
          <h3 className="profile-section__title">Personal Information</h3>
          <div className="profile-field">
            <label htmlFor="profile-name" className="profile-field__label">Full name</label>
            <input
              id="profile-name"
              name="name"
              type="text"
              defaultValue={user.name ?? ''}
              placeholder="Your name"
              className="profile-field__input"
              disabled={isPending}
            />
            {state?.fieldErrors?.name && (
              <p className="profile-field__error">{state.fieldErrors.name[0]}</p>
            )}
          </div>
          <div className="profile-field">
            <label htmlFor="profile-bio" className="profile-field__label">Bio</label>
            <textarea
              id="profile-bio"
              name="bio"
              rows={3}
              placeholder="Tell us about yourself..."
              className="profile-field__textarea"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Change Password */}
        <div className="profile-section">
          <h3 className="profile-section__title">Change Password</h3>
          <p className="profile-section__hint">Leave blank to keep your current password</p>
          <div className="profile-field">
            <label htmlFor="profile-current-pw" className="profile-field__label">
              Current password
            </label>
            <input
              id="profile-current-pw"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="profile-field__input"
              disabled={isPending}
            />
          </div>
          <div className="profile-field">
            <label htmlFor="profile-new-pw" className="profile-field__label">New password</label>
            <input
              id="profile-new-pw"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Min 8 chars, uppercase, number"
              className="profile-field__input"
              disabled={isPending}
            />
          </div>
          <div className="profile-field">
            <label htmlFor="profile-confirm-pw" className="profile-field__label">
              Confirm new password
            </label>
            <input
              id="profile-confirm-pw"
              name="confirmNewPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat new password"
              className="profile-field__input"
              disabled={isPending}
            />
            {state?.fieldErrors?.confirmNewPassword && (
              <p className="profile-field__error">{state.fieldErrors.confirmNewPassword[0]}</p>
            )}
          </div>
        </div>

        {/* Save Button */}
        <div className="profile-form__actions">
          <button
            type="submit"
            disabled={isPending}
            className="profile-submit-btn"
          >
            {isPending ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="profile-danger-zone">
        <h3 className="profile-danger-zone__title">⚠️ Danger Zone</h3>
        <div className="profile-danger-zone__actions">
          <div className="profile-danger-item">
            <div>
              <p className="profile-danger-item__label">Logout from all devices</p>
              <p className="profile-danger-item__hint">
                Revokes all active sessions — you&apos;ll be signed out everywhere.
              </p>
            </div>
            <form action={logoutEverywhereAction as any}>
              <button type="submit" className="profile-danger-btn">
                Logout everywhere
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

/**
 * RegisterForm.tsx — User Registration Form
 *
 * Premium registration form with:
 * - React 19 useActionState
 * - Real-time password strength indicator
 * - Field-level Zod error messages
 * - Password confirmation matching
 */

import { useActionState, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { registerAction } from '../actions/register.action';
import { OAuthButtons, AuthDivider } from './OAuthButtons';
import type { AuthActionResult } from '../types/auth.types';
import { ROUTES } from '@/shared/constants/routes';

const initialState: AuthActionResult = { success: false, error: '' };

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: '#374151' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: 'Very Weak', color: '#ef4444' },
    { label: 'Weak', color: '#f97316' },
    { label: 'Fair', color: '#eab308' },
    { label: 'Good', color: '#22c55e' },
    { label: 'Strong', color: '#6366f1' },
  ];
  return { score, ...levels[Math.min(score - 1, 4)] ?? { label: 'Very Weak', color: '#ef4444' } };
}

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);
  const [password, setPassword] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const strength = getPasswordStrength(password);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <div className="auth-card__logo">
          <span className="auth-card__logo-icon">⚡</span>
        </div>
        <h1 className="auth-card__title">Create your account</h1>
        <p className="auth-card__subtitle">Start building apps with AppForge AI — free forever</p>
      </div>

      <OAuthButtons isLoading={isPending} />
      <AuthDivider />

      {/* Global Error */}
      {state && !state.success && state.error && (
        <div className="auth-error" role="alert">
          <span className="auth-error__icon">⚠</span>
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="auth-form" noValidate>
        {/* Name */}
        <div className="auth-field">
          <label htmlFor="reg-name" className="auth-field__label">Full name</label>
          <input
            ref={nameRef}
            id="reg-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={isPending}
            placeholder="Sudhindra Kumar"
            className="auth-field__input"
            aria-invalid={!!state?.fieldErrors?.name}
          />
          {state?.fieldErrors?.name && (
            <p className="auth-field__error" role="alert">{state.fieldErrors.name[0]}</p>
          )}
        </div>

        {/* Email */}
        <div className="auth-field">
          <label htmlFor="reg-email" className="auth-field__label">Email address</label>
          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isPending}
            placeholder="you@example.com"
            className="auth-field__input"
            aria-invalid={!!state?.fieldErrors?.email}
          />
          {state?.fieldErrors?.email && (
            <p className="auth-field__error" role="alert">{state.fieldErrors.email[0]}</p>
          )}
        </div>

        {/* Password */}
        <div className="auth-field">
          <label htmlFor="reg-password" className="auth-field__label">Password</label>
          <input
            id="reg-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            disabled={isPending}
            placeholder="Min 8 chars, uppercase, number"
            className="auth-field__input"
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!state?.fieldErrors?.password}
          />
          {/* Strength Indicator */}
          {password && (
            <div className="auth-password-strength">
              <div className="auth-password-strength__bars">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className="auth-password-strength__bar"
                    style={{
                      backgroundColor: level <= strength.score ? strength.color : '#374151',
                    }}
                  />
                ))}
              </div>
              <span
                className="auth-password-strength__label"
                style={{ color: strength.color }}
              >
                {strength.label}
              </span>
            </div>
          )}
          {state?.fieldErrors?.password && (
            <p className="auth-field__error" role="alert">{state.fieldErrors.password[0]}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="auth-field">
          <label htmlFor="reg-confirm" className="auth-field__label">Confirm password</label>
          <input
            id="reg-confirm"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            disabled={isPending}
            placeholder="Repeat your password"
            className="auth-field__input"
            aria-invalid={!!state?.fieldErrors?.confirmPassword}
          />
          {state?.fieldErrors?.confirmPassword && (
            <p className="auth-field__error" role="alert">
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        {/* Submit */}
        <button type="submit" disabled={isPending} className="auth-submit-button">
          {isPending ? (
            <span className="auth-submit-button__loading">
              <svg className="w-4 h-4 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Creating account...
            </span>
          ) : (
            'Create account'
          )}
        </button>

        <p className="auth-form__tos">
          By creating an account, you agree to our{' '}
          <Link href="/terms" className="auth-card__footer-link">Terms of Service</Link>
          {' '}and{' '}
          <Link href="/privacy" className="auth-card__footer-link">Privacy Policy</Link>.
        </p>
      </form>

      <p className="auth-card__footer">
        Already have an account?{' '}
        <Link href={ROUTES.AUTH.LOGIN} className="auth-card__footer-link">Sign in</Link>
      </p>
    </div>
  );
}

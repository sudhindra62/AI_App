'use client';

/**
 * LoginForm.tsx — Email/Password Login Form
 *
 * Premium dark glassmorphism design with:
 * - React 19 useActionState for Server Action integration
 * - Real-time Zod field validation
 * - Accessible error messages (aria-describedby)
 * - Loading state with spinner
 * - "Remember me" toggle
 * - Forgot password link
 */

import { useActionState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { loginAction } from '../actions/login.action';
import { OAuthButtons, AuthDivider } from './OAuthButtons';
import type { AuthActionResult } from '../types/auth.types';
import { ROUTES } from '@/shared/constants/routes';

const initialState: AuthActionResult = { success: false, error: '' };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const emailRef = useRef<HTMLInputElement>(null);

  // Focus email on mount
  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  return (
    <div className="auth-card">
      {/* Header */}
      <div className="auth-card__header">
        <div className="auth-card__logo">
          <span className="auth-card__logo-icon">⚡</span>
        </div>
        <h1 className="auth-card__title">Welcome back</h1>
        <p className="auth-card__subtitle">Sign in to your AppForge AI account</p>
      </div>

      {/* OAuth Buttons */}
      <OAuthButtons isLoading={isPending} />

      <AuthDivider />

      {/* Global Error */}
      {state && !state.success && state.error && (
        <div className="auth-error" role="alert" aria-live="polite">
          <span className="auth-error__icon">⚠</span>
          <span>{state.error}</span>
        </div>
      )}

      {/* Credentials Form */}
      <form action={formAction} className="auth-form" noValidate>
        {/* Email Field */}
        <div className="auth-field">
          <label htmlFor="login-email" className="auth-field__label">
            Email address
          </label>
          <input
            ref={emailRef}
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isPending}
            placeholder="you@example.com"
            className="auth-field__input"
            aria-describedby={state?.fieldErrors?.email ? 'login-email-error' : undefined}
            aria-invalid={!!state?.fieldErrors?.email}
          />
          {state?.fieldErrors?.email && (
            <p id="login-email-error" className="auth-field__error" role="alert">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="auth-field">
          <div className="auth-field__label-row">
            <label htmlFor="login-password" className="auth-field__label">
              Password
            </label>
            <Link href={ROUTES.AUTH.FORGOT_PASSWORD} className="auth-field__forgot-link">
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={isPending}
            placeholder="••••••••"
            className="auth-field__input"
            aria-describedby={state?.fieldErrors?.password ? 'login-password-error' : undefined}
            aria-invalid={!!state?.fieldErrors?.password}
          />
          {state?.fieldErrors?.password && (
            <p id="login-password-error" className="auth-field__error" role="alert">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        {/* Remember Me */}
        <div className="auth-field auth-field--row">
          <input
            id="login-remember"
            name="rememberMe"
            type="checkbox"
            className="auth-field__checkbox"
            defaultChecked
          />
          <label htmlFor="login-remember" className="auth-field__checkbox-label">
            Stay signed in for 30 days
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="auth-submit-button"
          aria-label={isPending ? 'Signing in...' : 'Sign in'}
        >
          {isPending ? (
            <span className="auth-submit-button__loading">
              <svg className="w-4 h-4 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Signing in...
            </span>
          ) : (
            'Sign in'
          )}
        </button>
      </form>

      {/* Register Link */}
      <p className="auth-card__footer">
        Don&apos;t have an account?{' '}
        <Link href={ROUTES.AUTH.REGISTER} className="auth-card__footer-link">
          Create one free
        </Link>
      </p>
    </div>
  );
}

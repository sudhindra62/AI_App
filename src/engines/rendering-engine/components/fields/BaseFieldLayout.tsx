/**
 * BaseFieldLayout.tsx — Standard Form Field Container
 *
 * Wraps input components with standard label, help text, and error messages.
 * Ensures all dynamic fields have consistent spacing and accessibility.
 */
import React from 'react';
import type { DynamicFieldProps } from '../../types/engine.types';

interface BaseFieldLayoutProps extends Omit<DynamicFieldProps, 'value' | 'onChange' | 'onBlur'> {
  children: React.ReactNode;
}

export function BaseFieldLayout({ field, error, disabled, children }: BaseFieldLayoutProps) {
  const id = `field-${field.id}`;
  const errorId = `${id}-error`;
  const helpId = `${id}-help`;

  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {field.label}
        {field.isRequired && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
      </label>
      
      <div className="relative">
        {children}
      </div>
      
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      
      {!error && field.helpText && (
        <p id={helpId} className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {field.helpText}
        </p>
      )}
    </div>
  );
}

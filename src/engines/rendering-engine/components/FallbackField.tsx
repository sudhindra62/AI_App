/**
 * FallbackField.tsx — Unknown Component Fallback
 *
 * Renders gracefully when the engine encounters a FieldType
 * that hasn't been implemented yet in the ComponentRegistry.
 */
import React from 'react';
import type { DynamicFieldProps } from '../types/engine.types';

export function FallbackField({ field }: DynamicFieldProps) {
  return (
    <div className="p-4 rounded-md border border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-200">
      <div className="flex items-center gap-2 mb-1">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h4 className="font-medium text-sm">Unsupported Field Type</h4>
      </div>
      <p className="text-xs opacity-80">
        The field <strong>{field.label}</strong> uses the type <code>{field.type}</code> which is not currently registered in the rendering engine.
      </p>
    </div>
  );
}

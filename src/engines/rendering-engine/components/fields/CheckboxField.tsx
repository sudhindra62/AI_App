import React from 'react';
import type { DynamicFieldProps } from '../../types/engine.types';

export function CheckboxField(props: DynamicFieldProps) {
  const { field, value, onChange, onBlur, error, disabled } = props;
  const id = `field-${field.id}`;
  const errorId = `${id}-error`;
  const helpId = `${id}-help`;

  return (
    <div className="mb-4 flex flex-col">
      <div className="flex items-center space-x-2">
        <input
          id={id}
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          onBlur={onBlur}
          disabled={disabled || field.isReadOnly}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : field.helpText ? helpId : undefined}
          className="peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
        />
        <label
          htmlFor={id}
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          {field.label}
          {field.isRequired && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
        </label>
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

import React from 'react';
import type { DynamicFieldProps } from '../../types/engine.types';
import { BaseFieldLayout } from './BaseFieldLayout';

export function TextField(props: DynamicFieldProps) {
  const { field, value, onChange, onBlur, error, disabled } = props;
  const id = `field-${field.id}`;
  const errorId = `${id}-error`;
  const helpId = `${id}-help`;

  return (
    <BaseFieldLayout {...props}>
      <div className="relative flex items-center">
        {field.prefix && (
          <span className="absolute left-3 text-gray-500 pointer-events-none">
            {field.prefix}
          </span>
        )}
        <input
          id={id}
          type={field.type === 'EMAIL' ? 'email' : field.type === 'URL' ? 'url' : 'text'}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          disabled={disabled || field.isReadOnly}
          placeholder={field.placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : field.helpText ? helpId : undefined}
          className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50
            ${field.prefix ? 'pl-8' : ''}
            ${field.suffix ? 'pr-12' : ''}
            ${error ? 'border-red-500 focus-visible:ring-red-500' : ''}
          `}
        />
        {field.suffix && (
          <span className="absolute right-3 text-gray-500 pointer-events-none">
            {field.suffix}
          </span>
        )}
      </div>
    </BaseFieldLayout>
  );
}

import React from 'react';
import type { DynamicFieldProps } from '../../types/engine.types';
import { BaseFieldLayout } from './BaseFieldLayout';

export function TextareaField(props: DynamicFieldProps) {
  const { field, value, onChange, onBlur, error, disabled } = props;
  const id = `field-${field.id}`;

  return (
    <BaseFieldLayout {...props}>
      <textarea
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled || field.isReadOnly}
        placeholder={field.placeholder}
        aria-invalid={!!error}
        rows={4}
        className={`flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50
          ${error ? 'border-red-500 focus-visible:ring-red-500' : ''}
        `}
      />
    </BaseFieldLayout>
  );
}

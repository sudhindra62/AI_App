import React from 'react';
import type { DynamicFieldProps } from '../../types/engine.types';
import { BaseFieldLayout } from './BaseFieldLayout';

export function SelectField(props: DynamicFieldProps) {
  const { field, value, onChange, onBlur, error, disabled } = props;
  const id = `field-${field.id}`;

  const options = field.options || [];

  return (
    <BaseFieldLayout {...props}>
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled || field.isReadOnly}
        aria-invalid={!!error}
        className={`flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50
          ${error ? 'border-red-500 focus:ring-red-500' : ''}
        `}
      >
        <option value="" disabled>
          {field.placeholder || 'Select an option...'}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </BaseFieldLayout>
  );
}

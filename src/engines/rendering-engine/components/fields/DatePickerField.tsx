import React from 'react';
import type { DynamicFieldProps } from '../../types/engine.types';
import { BaseFieldLayout } from './BaseFieldLayout';

export function DatePickerField(props: DynamicFieldProps) {
  const { field, value, onChange, onBlur, error, disabled } = props;
  const id = `field-${field.id}`;

  // Ensure value is formatted as YYYY-MM-DD for standard date input
  let dateValue = '';
  if (value) {
    try {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        dateValue = d.toISOString().split('T')[0];
      }
    } catch {
      // ignore
    }
  }

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) {
      onChange(undefined);
      return;
    }
    // Parse back to ISO string for storage
    const date = new Date(val);
    onChange(date.toISOString());
  };

  return (
    <BaseFieldLayout {...props}>
      <input
        id={id}
        type={field.type === 'DATETIME' ? 'datetime-local' : 'date'}
        value={dateValue}
        onChange={handleDateChange}
        onBlur={onBlur}
        disabled={disabled || field.isReadOnly}
        aria-invalid={!!error}
        className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50
          ${error ? 'border-red-500 focus-visible:ring-red-500' : ''}
        `}
      />
    </BaseFieldLayout>
  );
}

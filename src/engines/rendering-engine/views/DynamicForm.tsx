'use client';

/**
 * DynamicForm.tsx — Rendering Engine Form View
 *
 * Renders a complete, validated form for an EngineEntity using the
 * ComponentRegistry and useDynamicForm hook.
 */

import React from 'react';
import { Controller } from 'react-hook-form';
import type { EngineEntity } from '../types/engine.types';
import { useDynamicForm } from '../hooks/useDynamicForm';
import { DynamicField } from '../components/DynamicField';

interface DynamicFormProps {
  entity: EngineEntity;
  initialData?: Record<string, any>;
  onSubmit: (data: any) => Promise<void> | void;
  isLoading?: boolean;
  submitLabel?: string;
  className?: string;
}

export function DynamicForm({
  entity,
  initialData,
  onSubmit,
  isLoading = false,
  submitLabel = 'Save',
  className = '',
}: DynamicFormProps) {
  const { form } = useDynamicForm({ entity, defaultValues: initialData });
  const { control, handleSubmit, formState: { isSubmitting } } = form;

  const handleFormSubmit = async (data: any) => {
    await onSubmit(data);
  };

  const pending = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className={`space-y-4 ${className}`} noValidate>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {entity.fields
          .filter((field) => !field.isHiddenInForm)
          .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
          .map((field) => (
            <div 
              key={field.id} 
              // Make textareas span full width by default
              className={field.type === 'TEXTAREA' ? 'md:col-span-2' : 'col-span-1'}
            >
              <Controller
                name={field.name}
                control={control}
                render={({ field: controllerField, fieldState }) => (
                  <DynamicField
                    field={field}
                    value={controllerField.value}
                    onChange={controllerField.onChange}
                    onBlur={controllerField.onBlur}
                    error={fieldState.error?.message}
                    disabled={pending || field.isReadOnly}
                  />
                )}
              />
            </div>
          ))}
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex justify-center rounded-md border border-transparent bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
        >
          {pending ? 'Processing...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

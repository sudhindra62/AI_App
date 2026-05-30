/**
 * useDynamicForm.ts — Dynamic Form Hook (react-hook-form + Zod)
 *
 * Dynamically constructs a Zod schema based on the EngineEntity's fields,
 * and initializes react-hook-form to manage state and validation.
 */

import { useMemo } from 'react';
import { useForm, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { EngineEntity, EngineField } from '../types/engine.types';

// ── Schema Builder ────────────────────────────────────────────────────────────

/**
 * Converts a single EngineField metadata definition into a Zod validation rule.
 */
function buildFieldSchema(field: EngineField): z.ZodTypeAny {
  let schema: z.ZodTypeAny;

  // Base type mapping
  switch (field.type) {
    case 'NUMBER':
    case 'DECIMAL':
    case 'CURRENCY':
    case 'PERCENTAGE':
      schema = z.number({ invalid_type_error: 'Must be a number' });
      break;
    case 'BOOLEAN':
      schema = z.boolean();
      break;
    case 'EMAIL':
      schema = z.string().email('Invalid email address');
      break;
    case 'URL':
      schema = z.string().url('Invalid URL');
      break;
    default:
      schema = z.string();
  }

  // Apply constraints
  if (field.validation) {
    if (schema instanceof z.ZodString) {
      if (field.validation.minLength !== undefined) schema = (schema as any).min(field.validation.minLength);
      if (field.validation.maxLength !== undefined) schema = (schema as any).max(field.validation.maxLength);
      if (field.validation.pattern) schema = (schema as any).regex(new RegExp(field.validation.pattern), field.validation.patternMessage || 'Invalid format');
    } else if (schema instanceof z.ZodNumber) {
      if (field.validation.min !== undefined) schema = (schema as any).min(field.validation.min);
      if (field.validation.max !== undefined) schema = (schema as any).max(field.validation.max);
    }
  }

  // Handle required vs optional
    if (field.isRequired) {
    if (schema instanceof z.ZodString) {
      schema = (schema as any).min(1, 'This field is required');
    }
  } else {
    // If not required, it can be optional or null (boolean is a special case)
    if (field.type !== 'BOOLEAN') {
      schema = schema.optional().or(z.literal(''));
    }
  }

  return schema;
}

/**
 * Builds a complete Zod object schema for the entire entity.
 */
function buildEntitySchema(entity: EngineEntity): z.ZodObject<any> {
  const shape: Record<string, z.ZodTypeAny> = {};
  
  for (const field of entity.fields) {
    if (!field.isHiddenInForm && !field.isReadOnly) {
      shape[field.name] = buildFieldSchema(field);
    }
  }

  return z.object(shape);
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export interface UseDynamicFormProps {
  entity: EngineEntity;
  defaultValues?: Record<string, any>;
}

export interface UseDynamicFormReturn {
  form: UseFormReturn<any>;
  schema: z.ZodObject<any>;
}

/**
 * Hook to initialize a dynamic form.
 * Builds the Zod schema on the fly and sets up react-hook-form.
 */
export function useDynamicForm({ entity, defaultValues = {} }: UseDynamicFormProps): UseDynamicFormReturn {
  // Memoize schema so it doesn't rebuild on every render
  const schema = useMemo(() => buildEntitySchema(entity), [entity]);

  // Merge provided defaultValues with field defaultValue configs
  const mergedDefaultValues = useMemo(() => {
    const defaults = { ...defaultValues };
    entity.fields.forEach(field => {
      if (defaults[field.name] === undefined && field.defaultValue !== undefined) {
        defaults[field.name] = field.defaultValue;
      } else if (defaults[field.name] === undefined && field.type === 'BOOLEAN') {
        defaults[field.name] = false;
      }
    });
    return defaults;
  }, [entity, defaultValues]);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: mergedDefaultValues,
    mode: 'onTouched', // Validate on blur
  });

  return { form, schema };
}

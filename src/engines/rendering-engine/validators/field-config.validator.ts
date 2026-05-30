/**
 * field-config.validator.ts — Configuration Validation Schemas
 *
 * Validates the raw JSON configuration stored in the database.
 * Used when building Zod schemas dynamically for forms, and when
 * creating/updating fields in the Entity Builder.
 */

import { z } from 'zod';
import { FieldType } from '@prisma/client';

export const selectOptionSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  value: z.string().min(1, 'Value is required'),
  color: z.string().regex(/^#([0-9A-F]{3}){1,2}$/i, 'Must be a valid hex color').optional(),
});

export const fieldValidationSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  minLength: z.number().int().nonnegative().optional(),
  maxLength: z.number().int().positive().optional(),
  pattern: z.string().optional(),
  patternMessage: z.string().optional(),
});

export const fileConfigSchema = z.object({
  maxSizeMB: z.number().positive().max(100).optional(),
  acceptedTypes: z.array(z.string()).optional(),
  multiple: z.boolean().optional().default(false),
});

/**
 * Validates an entire EngineField object parsed from the database.
 */
export const engineFieldSchema = z.object({
  id: z.string().cuid(),
  name: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'Must be camelCase or snake_case without spaces'),
  label: z.string().min(1),
  type: z.nativeEnum(FieldType),
  
  isRequired: z.boolean().default(false),
  isReadOnly: z.boolean().default(false),
  isUnique: z.boolean().default(false),
  
  defaultValue: z.any().optional(),
  options: z.array(selectOptionSchema).optional(),
  validation: fieldValidationSchema.optional(),
  fileConfig: fileConfigSchema.optional(),
  
  placeholder: z.string().optional(),
  helpText: z.string().optional(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  
  isHiddenInList: z.boolean().default(false),
  isHiddenInForm: z.boolean().default(false),
  
  relatedEntityId: z.string().cuid().optional().nullable(),
});

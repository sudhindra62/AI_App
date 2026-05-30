/**
 * validation-engine.ts — Server-Side Metadata Validation
 *
 * Dynamically constructs Zod schemas based on the DB GeneratedField metadata
 * to validate incoming JSON payloads on the server.
 */

import { z } from 'zod';
import type { GeneratedField } from '@prisma/client';

/**
 * Constructs a Zod validation schema for an entire entity based on its fields.
 * 
 * @param fields The metadata fields belonging to the entity
 * @param isUpdate If true, all fields become optional (for PATCH/PUT partial updates)
 */
export function buildDynamicSchema(fields: GeneratedField[], isUpdate = false): z.ZodObject<any> {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    // System fields (like id, createdAt) should not be mutated by users
    if (field.isSystem || field.isReadOnly) continue;

    let fieldSchema: z.ZodTypeAny;
    const validation = field.validation as any || {};

    // Base type
    switch (field.type) {
      case 'NUMBER':
      case 'DECIMAL':
      case 'CURRENCY':
      case 'PERCENTAGE':
        fieldSchema = z.number({ invalid_type_error: `Field '${field.name}' must be a number` });
        if (validation.min !== undefined) fieldSchema = (fieldSchema as z.ZodNumber).min(validation.min);
        if (validation.max !== undefined) fieldSchema = (fieldSchema as z.ZodNumber).max(validation.max);
        break;
      
      case 'BOOLEAN':
        fieldSchema = z.boolean({ invalid_type_error: `Field '${field.name}' must be a boolean` });
        break;
      
      case 'EMAIL':
        fieldSchema = z.string().email(`Field '${field.name}' must be a valid email`);
        break;
      
      case 'URL':
        fieldSchema = z.string().url(`Field '${field.name}' must be a valid URL`);
        break;
      
      case 'DATE':
      case 'DATETIME':
        fieldSchema = z.string().datetime({ message: `Field '${field.name}' must be a valid ISO datetime string` })
          .or(z.date())
          .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'));
        break;

      default:
        fieldSchema = z.string({ invalid_type_error: `Field '${field.name}' must be a string` });
        if (validation.minLength !== undefined) fieldSchema = (fieldSchema as z.ZodString).min(validation.minLength);
        if (validation.maxLength !== undefined) fieldSchema = (fieldSchema as z.ZodString).max(validation.maxLength);
        if (validation.pattern) {
          fieldSchema = (fieldSchema as z.ZodString).regex(
            new RegExp(validation.pattern),
            validation.patternMessage || `Field '${field.name}' format is invalid`
          );
        }
    }

    // Nullability and Required logic
    if (isUpdate) {
      fieldSchema = fieldSchema.optional().nullable();
    } else if (!field.isRequired) {
      if (field.type !== 'BOOLEAN') {
        fieldSchema = fieldSchema.optional().nullable();
      }
    }

    shape[field.name] = fieldSchema;
  }

  // .strict() ensures that fields NOT defined in metadata are rejected (Schema Mismatch Detection)
  return z.object(shape).strict({
    message: 'Payload contains fields not defined in the entity schema',
  });
}

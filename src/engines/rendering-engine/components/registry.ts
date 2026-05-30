/**
 * ComponentRegistry.ts — Dynamic Field Registration Map
 *
 * Implements the Component Registry Pattern.
 * Maps FieldType enums to their corresponding React implementations.
 * Allows easy extensibility: to add a new field type, just build the component
 * and add it to this map.
 */

import React from 'react';
import type { DynamicFieldProps } from '../types/engine.types';
import type { FieldType } from '@prisma/client';

import { TextField } from './fields/TextField';
import { NumberField } from './fields/NumberField';
import { TextareaField } from './fields/TextareaField';
import { SelectField } from './fields/SelectField';
import { CheckboxField } from './fields/CheckboxField';
import { DatePickerField } from './fields/DatePickerField';
// Fallback
import { FallbackField } from './FallbackField';

/**
 * Registry mapping DB FieldType strings to React components.
 */
export const COMPONENT_REGISTRY: Partial<Record<FieldType, React.ComponentType<DynamicFieldProps>>> = {
  // Text Types
  TEXT: TextField,
  EMAIL: TextField,
  URL: TextField,
  PHONE: TextField,
  
  // Multi-line
  TEXTAREA: TextareaField,
  
  // Numeric Types
  NUMBER: NumberField,
  DECIMAL: NumberField,
  CURRENCY: NumberField,
  PERCENTAGE: NumberField,
  
  // Boolean
  BOOLEAN: CheckboxField,
  
  // Select
  SELECT: SelectField,

  // Date
  DATE: DatePickerField,
  DATETIME: DatePickerField,
  
  // Add other types as they are implemented...
  // MULTI_SELECT, RELATION, FILE, IMAGE, etc.
};

/**
 * Retrieves the component for a given field type.
 * Returns the FallbackField if the component is not registered.
 */
export function getComponentForField(type: FieldType): React.ComponentType<DynamicFieldProps> {
  const Component = COMPONENT_REGISTRY[type];
  
  if (!Component) {
    console.warn(`[RenderingEngine] No component registered for FieldType: ${type}`);
    return FallbackField;
  }
  
  return Component;
}

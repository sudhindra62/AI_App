/**
 * engine.types.ts — Dynamic Rendering Engine Types
 *
 * Maps directly to the Prisma schema (GeneratedEntity, GeneratedField).
 * These types form the contract between the metadata defined in the DB
 * and the components that render them on the screen.
 */

import { FieldType } from '@prisma/client';

export type { FieldType } from '@prisma/client';

// ── Field Configurations ──────────────────────────────────────────────

export interface FieldValidation {
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  patternMessage?: string;
}

export interface SelectOption {
  label: string;
  value: string;
  color?: string; // Optional hex color for badges
}

export interface FileConfig {
  maxSizeMB?: number;
  acceptedTypes?: string[];
  multiple?: boolean;
}

// ── Engine Representations ───────────────────────────────────────────

/**
 * A runtime representation of a field, parsed from the DB.
 */
export interface EngineField {
  id: string;
  name: string;          // e.g. "productName" (camelCase, used for data keys)
  label: string;         // e.g. "Product Name"
  type: FieldType;
  
  // Constraints
  isRequired: boolean;
  isReadOnly: boolean;
  isUnique: boolean;
  
  // JSON configurations (parsed)
  defaultValue?: any;
  options?: SelectOption[];
  validation?: FieldValidation;
  fileConfig?: FileConfig;
  
  // Display
  placeholder?: string;
  helpText?: string;
  prefix?: string;
  suffix?: string;
  
  // Visibility
  isHiddenInList: boolean;
  isHiddenInForm: boolean;
  // Ordering index for fields within the entity form/list
  orderIndex?: number;
  // Optional column width (in pixels) for table displays
  columnWidth?: number;
  
  // Relations
  relatedEntityId?: string | null;
}

/**
 * A runtime representation of an entity, parsed from the DB.
 */
export interface EngineEntity {
  id: string;
  name: string;
  pluralName: string;
  slug: string;
  displayField?: string | null;
  fields: EngineField[];
}

// ── Component Props Interfaces ────────────────────────────────────────

/**
 * Standard props passed to EVERY dynamic field component.
 * Ensures consistent interface across the engine.
 */
export interface DynamicFieldProps {
  field: EngineField;
  
  // react-hook-form integration
  value: any;
  onChange: (value: any) => void;
  onBlur: () => void;
  
  // Error state
  error?: string;
  
  // General state
  disabled?: boolean;
}

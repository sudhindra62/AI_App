/**
 * DynamicField.tsx — The Dynamic Component Loader
 *
 * This is the entry point for rendering a single field.
 * It takes an EngineField definition, looks up the correct React component
 * in the ComponentRegistry, and renders it wrapped in an ErrorBoundary.
 */

import React from 'react';
import type { DynamicFieldProps } from '../types/engine.types';
import { getComponentForField } from './registry';
import { EngineErrorBoundary } from './ErrorBoundary';

export function DynamicField(props: DynamicFieldProps) {
  const { field } = props;
  
  // 1. Look up component in registry (falls back to FallbackField if unknown)
  const Component = getComponentForField(field.type);
  
  // 2. Render with error boundary protection
  return (
    <EngineErrorBoundary componentName={`DynamicField (${field.type})`} fallbackMessage={`Failed to render field: ${field.label}`}>
      <Component {...props} />
    </EngineErrorBoundary>
  );
}

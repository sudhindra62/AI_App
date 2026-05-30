/**
 * index.ts — Dynamic Rendering Engine Public API
 *
 * Exposes the components, hooks, and types for consuming apps
 * to generate UIs from metadata.
 */

// Components
export { DynamicField } from './components/DynamicField';
export { COMPONENT_REGISTRY, getComponentForField } from './components/registry';
export { EngineErrorBoundary } from './components/ErrorBoundary';

// Views
export { DynamicForm } from './views/DynamicForm';
export { DynamicTable } from './views/DynamicTable';
export { DashboardGrid } from './views/DashboardGrid';
export { StatsWidget } from './views/StatsWidget';

// Hooks
export { useDynamicForm } from './hooks/useDynamicForm';

// Validators
export { engineFieldSchema } from './validators/field-config.validator';

// Types
export type * from './types/engine.types';

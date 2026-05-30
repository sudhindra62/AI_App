/**
 * IAppModule — Module Interface Contract
 *
 * ARCHITECTURE NOTE:
 * Every plug-and-play module in src/modules/ MUST implement this interface.
 * The ModuleRegistry (src/modules/index.ts) calls isEnabled() to determine
 * whether to initialize a module at startup.
 *
 * Module isolation rules:
 * - Modules may only depend on: src/shared/, src/types/, src/utils/
 * - Modules MUST NOT import from other modules
 * - Modules MUST NOT import from src/features/
 * - Modules communicate with core via well-defined service interfaces
 *
 * @see docs/modules/MODULES.md
 * @see docs/adr/ADR-003-module-isolation.md
 */

export interface IAppModule {
  /** Display name of the module, used for logging */
  readonly name: string;

  /** Semantic version of the module */
  readonly version: string;

  /**
   * Returns true if this module should be active.
   * Implementation reads from feature flags configuration.
   */
  isEnabled(): boolean;

  /**
   * Called once at application startup (if isEnabled() returns true).
   * Use for: registering event handlers, setting up background jobs,
   * validating required env vars, etc.
   */
  initialize(): Promise<void>;

  /**
   * Called on graceful shutdown or when module is dynamically disabled.
   * Use for: cleanup, closing connections, flushing queues.
   */
  teardown(): Promise<void>;
}

/**
 * ModuleMetadata — descriptive info about a module for the admin dashboard
 */
export interface ModuleMetadata {
  name: string;
  version: string;
  description: string;
  isEnabled: boolean;
  featureFlag: string;
}

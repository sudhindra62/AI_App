'use client';

/**
 * ErrorBoundary.tsx — Engine Graceful Failure Wrapper
 *
 * Prevents a single misconfigured dynamic field from crashing the entire page.
 * Wraps dynamic components to catch rendering errors and display a fallback UI.
 */

import React, { Component, ErrorInfo } from 'react';

interface Props {
  children: React.ReactNode;
  fallbackMessage?: string;
  componentName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class EngineErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[Rendering Engine Error] ${this.props.componentName || 'Component'}:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded-md border border-red-200 bg-red-50 text-red-900 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-200">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h4 className="font-medium text-sm">Rendering Error</h4>
          </div>
          <p className="text-xs opacity-80">
            {this.props.fallbackMessage || `Failed to render ${this.props.componentName || 'component'}.`}
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

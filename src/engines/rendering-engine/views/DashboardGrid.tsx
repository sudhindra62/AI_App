/**
 * DashboardGrid.tsx — Dynamic Layout Grid
 *
 * Renders a responsive grid of widgets/cards.
 */

import React from 'react';

export interface DashboardGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  className?: string;
}

export function DashboardGrid({ children, columns = 3, className = '' }: DashboardGridProps) {
  const gridClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  }[columns];

  return (
    <div className={`grid gap-4 md:gap-8 ${gridClass} ${className}`}>
      {children}
    </div>
  );
}

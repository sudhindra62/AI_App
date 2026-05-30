/**
 * StatsWidget.tsx — Dashboard KPI Component
 *
 * Renders a standard Key Performance Indicator widget.
 */

import React from 'react';

export interface StatsWidgetProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number; // percentage (e.g. 12.5)
    isPositive: boolean;
    label?: string; // e.g. "vs last month"
  };
  className?: string;
}

export function StatsWidget({ title, value, icon, trend, className = '' }: StatsWidgetProps) {
  return (
    <div className={`rounded-xl border bg-card text-card-foreground shadow-sm p-6 ${className}`}>
      <div className="flex flex-row items-center justify-between pb-2">
        <h3 className="tracking-tight text-sm font-medium text-muted-foreground">
          {title}
        </h3>
        {icon && <div className="text-muted-foreground w-4 h-4">{icon}</div>}
      </div>
      <div className="flex flex-col gap-1">
        <div className="text-2xl font-bold">{value}</div>
        {trend && (
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <span className={trend.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </span>
            {trend.label && <span>{trend.label}</span>}
          </p>
        )}
      </div>
    </div>
  );
}

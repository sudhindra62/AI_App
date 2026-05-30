/**
 * DynamicTable.tsx — Rendering Engine Data Grid View
 *
 * Renders a data table for an EngineEntity.
 * Displays only fields where `isHiddenInList` is false.
 */

import React from 'react';
import type { EngineEntity } from '../types/engine.types';

interface DynamicTableProps {
  entity: EngineEntity;
  data: Array<Record<string, any>>;
  isLoading?: boolean;
  onRowClick?: (record: any) => void;
  className?: string;
}

export function DynamicTable({
  entity,
  data,
  isLoading = false,
  onRowClick,
  className = '',
}: DynamicTableProps) {
  // Filter and sort columns for list view
  const columns = entity.fields
    .filter((field) => !field.isHiddenInList)
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">Loading data...</div>;
  }

  if (data.length === 0) {
    return (
      <div className="p-8 text-center border rounded-md border-dashed bg-gray-50 dark:bg-gray-900/50">
        <p className="text-gray-500">No {entity.pluralName.toLowerCase()} found.</p>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto border rounded-md shadow-sm ${className}`}>
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
        <thead className="bg-gray-50 dark:bg-gray-900/80">
          <tr>
            {columns.map((col) => (
              <th
                key={col.id}
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
                style={{ width: col.columnWidth ? `${col.columnWidth}px` : 'auto' }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-950 divide-y divide-gray-200 dark:divide-gray-800">
          {data.map((row, idx) => (
            <tr
              key={row.id || idx}
              onClick={() => onRowClick?.(row)}
              className={onRowClick ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors' : ''}
            >
              {columns.map((col) => {
                const value = row[col.name];
                return (
                  <td key={col.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {renderCell(col.type, value, col.prefix, col.suffix)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Helper to format values for table display based on FieldType.
 */
function renderCell(type: string, value: any, prefix?: string, suffix?: string): React.ReactNode {
  if (value === null || value === undefined) return <span className="text-gray-400">-</span>;

  let displayValue: string;

  switch (type) {
    case 'BOOLEAN':
      return value ? (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Yes</span>
      ) : (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">No</span>
      );
    case 'CURRENCY':
    case 'DECIMAL':
      displayValue = Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      break;
    case 'DATE':
    case 'DATETIME':
      try {
        const date = new Date(value);
        displayValue = type === 'DATE' ? date.toLocaleDateString() : date.toLocaleString();
      } catch {
        displayValue = String(value);
      }
      break;
    default:
      displayValue = String(value);
  }

  return (
    <span>
      {prefix && <span className="text-gray-500 mr-1">{prefix}</span>}
      {displayValue}
      {suffix && <span className="text-gray-500 ml-1">{suffix}</span>}
    </span>
  );
}

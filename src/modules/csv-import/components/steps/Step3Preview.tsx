'use client';

import React, { useMemo } from 'react';
import type { EngineEntity } from '@/engines/rendering-engine';
import { buildDynamicSchema } from '@/engines/backend-runtime';

interface Step3PreviewProps {
  csvHeaders: string[];
  csvPreviewData: any[][];
  mappings: Record<string, string | null>;
  entity: EngineEntity;
  onConfirm: () => void;
  onBack: () => void;
}

export function Step3Preview({ csvHeaders, csvPreviewData, mappings, entity, onConfirm, onBack }: Step3PreviewProps) {
  // Convert CSV arrays to Objects based on mapping
  const mappedRows = useMemo(() => {
    return csvPreviewData.map(rowArray => {
      const rowObject: Record<string, any> = {};
      csvHeaders.forEach((header, index) => {
        const fieldName = mappings[header];
        if (fieldName) {
          rowObject[fieldName] = rowArray[index];
        }
      });
      return rowObject;
    });
  }, [csvPreviewData, csvHeaders, mappings]);

  // Run Zod validation on preview rows
  const validationResults = useMemo(() => {
    // Note: In browser, we must ensure validation-engine functions work without Node APIs
    // buildDynamicSchema only relies on 'zod' which is browser-safe.
    const schema = buildDynamicSchema(entity.fields as any, false);
    
    return mappedRows.map(row => {
      // Cast numerical fields if necessary (PapaParse returns strings by default)
      const typedRow = { ...row };
      entity.fields.forEach(f => {
        if (typedRow[f.name] && (f.type === 'NUMBER' || f.type === 'DECIMAL' || f.type === 'CURRENCY' || f.type === 'PERCENTAGE')) {
          typedRow[f.name] = Number(typedRow[f.name]);
        }
      });

      const result = schema.safeParse(typedRow);
      return result;
    });
  }, [mappedRows, entity.fields]);

  const activeFields = entity.fields.filter(f => Object.values(mappings).includes(f.name));

  return (
    <div className="flex flex-col space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Preview Data</h2>
        <p className="text-sm text-gray-500">Review the first few rows to ensure data mapping is correct.</p>
      </div>

      <div className="mt-4 border rounded-md overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
          <thead className="bg-gray-50 dark:bg-gray-900/80">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-10">Valid</th>
              {activeFields.map(field => (
                <th key={field.id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {field.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-950 divide-y divide-gray-200 dark:divide-gray-800">
            {mappedRows.map((row, rowIndex) => {
              const res = validationResults[rowIndex];
              const isValid = res.success;
              
              return (
                <tr key={rowIndex} className={isValid ? '' : 'bg-red-50 dark:bg-red-900/10'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {isValid ? '✅' : '❌'}
                  </td>
                  {activeFields.map(field => {
                    const value = row[field.name];
                    return (
                      <td key={field.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                        {value !== undefined ? String(value) : '-'}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between pt-4">
        <button onClick={onBack} className="px-4 py-2 text-sm border rounded-md hover:bg-gray-50 dark:hover:bg-gray-800">
          Back
        </button>
        <button onClick={onConfirm} className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
          Start Import
        </button>
      </div>
    </div>
  );
}

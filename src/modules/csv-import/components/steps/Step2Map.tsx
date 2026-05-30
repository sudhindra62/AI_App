'use client';

import React, { useEffect, useState } from 'react';
import type { EngineEntity } from '@/engines/rendering-engine';

interface Step2MapProps {
  csvHeaders: string[];
  entity: EngineEntity;
  initialMappings: Record<string, string | null>;
  onMappingComplete: (mappings: Record<string, string | null>) => void;
  onBack: () => void;
}

export function Step2Map({ csvHeaders, entity, initialMappings, onMappingComplete, onBack }: Step2MapProps) {
  const [mappings, setMappings] = useState<Record<string, string | null>>(initialMappings);

  // Auto-map on mount if empty
  useEffect(() => {
    if (Object.keys(initialMappings).length === 0) {
      const autoMappings: Record<string, string | null> = {};
      csvHeaders.forEach(header => {
        // Simple fuzzy match by converting to lowercase alphanumeric
        const normalizedHeader = header.toLowerCase().replace(/[^a-z0-9]/g, '');
        const matchedField = entity.fields.find(f => 
          f.name.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedHeader ||
          f.label.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedHeader
        );
        autoMappings[header] = matchedField ? matchedField.name : null;
      });
      setMappings(autoMappings);
    }
  }, [csvHeaders, entity.fields, initialMappings]);

  const handleMapChange = (header: string, fieldName: string) => {
    setMappings(prev => ({
      ...prev,
      [header]: fieldName === 'IGNORE' ? null : fieldName
    }));
  };

  const handleContinue = () => {
    onMappingComplete(mappings);
  };

  return (
    <div className="flex flex-col space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Map Columns</h2>
        <p className="text-sm text-gray-500">Match the columns from your CSV to the fields in the {entity.name} entity.</p>
      </div>

      <div className="mt-4 border rounded-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
          <thead className="bg-gray-50 dark:bg-gray-900/80">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CSV Column Header</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Maps to Field</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-950 divide-y divide-gray-200 dark:divide-gray-800">
            {csvHeaders.map(header => (
              <tr key={header}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">
                  {header}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <select
                    value={mappings[header] || 'IGNORE'}
                    onChange={(e) => handleMapChange(header, e.target.value)}
                    className="block w-full max-w-xs rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm dark:bg-gray-900 dark:border-gray-700"
                  >
                    <option value="IGNORE">-- Ignore Column --</option>
                    {entity.fields.map(field => (
                      <option key={field.id} value={field.name}>
                        {field.label} {field.isRequired ? '*' : ''}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between pt-4">
        <button onClick={onBack} className="px-4 py-2 text-sm border rounded-md hover:bg-gray-50 dark:hover:bg-gray-800">
          Back
        </button>
        <button onClick={handleContinue} className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
          Continue to Preview
        </button>
      </div>
    </div>
  );
}

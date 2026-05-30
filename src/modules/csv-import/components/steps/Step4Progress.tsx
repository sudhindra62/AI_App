'use client';

import React, { useEffect, useState, useRef } from 'react';
import Papa from 'papaparse';
import type { EngineEntity } from '@/engines/rendering-engine';
import { createImportJobAction, processChunkAction, finalizeJobAction } from '../../actions/import.actions';
import type { ImportStatus, CSVRowError } from '../../types/import.types';

interface Step4ProgressProps {
  file: File;
  csvHeaders: string[];
  mappings: Record<string, string | null>;
  entity: EngineEntity;
  applicationId: string;
  onFinish: () => void;
}

const CHUNK_SIZE = 100;

export function Step4Progress({ file, csvHeaders, mappings, entity, applicationId, onFinish }: Step4ProgressProps) {
  const [status, setStatus] = useState<ImportStatus>('PENDING');
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState({ total: 0, processed: 0, success: 0, errors: 0 });
  const [errorLog, setErrorLog] = useState<CSVRowError[]>([]);
  
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    startImportProcess();
  }, []);

  const startImportProcess = () => {
    setStatus('PROCESSING');
    
    Papa.parse(file, {
      skipEmptyLines: true,
      header: false, // We handle mapping manually based on row arrays
      complete: async (results) => {
        const data = results.data as any[][];
        if (data.length < 2) {
          setStatus('FAILED');
          return;
        }

        const totalRows = data.length - 1; // subtract header
        setStats(s => ({ ...s, total: totalRows }));

        try {
          // 1. Create Job in DB
          const initRes = await createImportJobAction(applicationId, entity.slug, file.name, totalRows, mappings);
          if (!initRes.success || !initRes.jobId) throw new Error(initRes.error);
          const jobId = initRes.jobId;

          // 2. Process chunks
          let processed = 0;
          let success = 0;
          let errorsCount = 0;

          // Skip header row
          for (let i = 1; i < data.length; i += CHUNK_SIZE) {
            const chunkArrays = data.slice(i, i + CHUNK_SIZE);
            
            // Map arrays to objects
            const chunkRows = chunkArrays.map(rowArray => {
              const obj: Record<string, any> = {};
              csvHeaders.forEach((header, idx) => {
                const fieldName = mappings[header];
                if (fieldName) {
                  // Basic type casting
                  const fieldDef = entity.fields.find(f => f.name === fieldName);
                  let val = rowArray[idx];
                  if (fieldDef && ['NUMBER', 'DECIMAL', 'CURRENCY', 'PERCENTAGE'].includes(fieldDef.type) && val) {
                    val = Number(val);
                  } else if (fieldDef && fieldDef.type === 'BOOLEAN') {
                    val = String(val).toLowerCase() === 'true' || val === '1';
                  }
                  obj[fieldName] = val;
                }
              });
              return obj;
            });

            // Send chunk to server
            const res = await processChunkAction({
              jobId,
              rows: chunkRows,
              startIndex: i - 1 // 0-indexed for data rows
            });

            processed += chunkRows.length;
            
            if (res.success && res.data) {
              success += res.data.successCount;
              errorsCount += res.data.errors.length;
              if (res.data.errors.length > 0) {
                setErrorLog(prev => [...prev, ...res.data!.errors]);
              }
            }

            setStats({ total: totalRows, processed, success, errors: errorsCount });
            setProgress(Math.round((processed / totalRows) * 100));
          }

          // 3. Finalize Job
          const finalRes = await finalizeJobAction(jobId);
          if (finalRes.success) {
            setStatus(finalRes.status as ImportStatus);
          } else {
            setStatus('FAILED');
          }

        } catch (err: any) {
          console.error(err);
          setStatus('FAILED');
        }
      }
    });
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-2">
          {status === 'PROCESSING' && 'Importing Data...'}
          {status === 'COMPLETED' && 'Import Complete!'}
          {status === 'FAILED_PARTIAL' && 'Import Complete with Errors'}
          {status === 'FAILED' && 'Import Failed'}
        </h2>
        <p className="text-sm text-gray-500">
          {stats.processed} of {stats.total} rows processed
        </p>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
        <div 
          className={`h-2.5 rounded-full ${status === 'FAILED' ? 'bg-red-600' : 'bg-primary'}`} 
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="border rounded-md p-4">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</div>
          <div className="text-xs text-gray-500 uppercase">Total Rows</div>
        </div>
        <div className="border rounded-md p-4">
          <div className="text-2xl font-bold text-green-600">{stats.success}</div>
          <div className="text-xs text-gray-500 uppercase">Successful</div>
        </div>
        <div className="border rounded-md p-4">
          <div className="text-2xl font-bold text-red-600">{stats.errors}</div>
          <div className="text-xs text-gray-500 uppercase">Failed</div>
        </div>
      </div>

      {errorLog.length > 0 && (
        <div className="border border-red-200 rounded-md overflow-hidden">
          <div className="bg-red-50 dark:bg-red-900/20 px-4 py-2 border-b border-red-200">
            <h3 className="text-sm font-medium text-red-800 dark:text-red-300">Error Log (Top 100)</h3>
          </div>
          <div className="max-h-60 overflow-y-auto bg-white dark:bg-gray-950">
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {errorLog.slice(0, 100).map((err, i) => (
                <li key={i} className="px-4 py-2 text-sm flex gap-4">
                  <span className="font-mono text-gray-500 w-16">Row {err.rowIndex}</span>
                  <span className="text-red-600 flex-1">{err.error}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {status !== 'PROCESSING' && (
        <div className="flex justify-end pt-4">
          <button onClick={onFinish} className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
            Done
          </button>
        </div>
      )}
    </div>
  );
}

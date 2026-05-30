'use client';

import React, { useState } from 'react';
import type { EngineEntity } from '@/engines/rendering-engine';
import { Step1Upload } from './steps/Step1Upload';
import { Step2Map } from './steps/Step2Map';
import { Step3Preview } from './steps/Step3Preview';
import { Step4Progress } from './steps/Step4Progress';
import type { ImportWizardState } from '../types/import.types';

interface CSVImportWizardProps {
  applicationId: string;
  entity: EngineEntity;
  onClose: () => void;
}

export function CSVImportWizard({ applicationId, entity, onClose }: CSVImportWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [state, setState] = useState<Partial<ImportWizardState>>({});

  const handleFileAccepted = (file: File, headers: string[], previewData: any[][]) => {
    setState(prev => ({ ...prev, file, csvHeaders: headers, csvPreviewData: previewData }));
    setStep(2);
  };

  const handleMappingComplete = (mappings: Record<string, string | null>) => {
    setState(prev => ({ ...prev, mappings }));
    setStep(3);
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-card rounded-xl shadow-lg border">
      {/* Wizard Header / Stepper */}
      <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50 dark:bg-gray-900/50 rounded-t-xl">
        <h1 className="text-lg font-bold">Import to {entity.pluralName}</h1>
        <div className="flex space-x-2 text-sm">
          <span className={`px-2 py-1 rounded-full ${step === 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>1. Upload</span>
          <span className={`px-2 py-1 rounded-full ${step === 2 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>2. Map</span>
          <span className={`px-2 py-1 rounded-full ${step === 3 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>3. Preview</span>
          <span className={`px-2 py-1 rounded-full ${step === 4 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>4. Import</span>
        </div>
      </div>

      <div className="p-6">
        {step === 1 && (
          <Step1Upload onFileAccepted={handleFileAccepted} />
        )}
        
        {step === 2 && state.csvHeaders && (
          <Step2Map 
            csvHeaders={state.csvHeaders}
            entity={entity}
            initialMappings={state.mappings || {}}
            onMappingComplete={handleMappingComplete}
            onBack={() => setStep(1)}
          />
        )}

        {step === 3 && state.csvHeaders && state.csvPreviewData && state.mappings && (
          <Step3Preview
            csvHeaders={state.csvHeaders}
            csvPreviewData={state.csvPreviewData}
            mappings={state.mappings}
            entity={entity}
            onConfirm={() => setStep(4)}
            onBack={() => setStep(2)}
          />
        )}

        {step === 4 && state.file && state.csvHeaders && state.mappings && (
          <Step4Progress
            file={state.file}
            csvHeaders={state.csvHeaders}
            mappings={state.mappings}
            entity={entity}
            applicationId={applicationId}
            onFinish={onClose}
          />
        )}
      </div>
    </div>
  );
}

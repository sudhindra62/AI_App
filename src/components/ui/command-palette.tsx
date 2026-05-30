'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
// Command is imported from cmkd (Requires npm install cmdk)
// import { Command } from 'cmdk'; 

/**
 * Placeholder Command Palette for Cmd+K functionality.
 * In a real implementation, this wraps `cmdk`.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm animate-fade-in flex pt-[20vh] justify-center">
      <div className="w-full max-w-2xl border rounded-xl shadow-2xl bg-card overflow-hidden animate-slide-up">
        {/* Fallback UI simulating cmdk since we can't reliably install it here */}
        <div className="flex items-center border-b px-3">
          <input 
            autoFocus
            className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Search applications, entities, or workflows..."
          />
        </div>
        <div className="max-h-[300px] overflow-y-auto p-2">
          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Suggestions</div>
          <button onClick={() => { router.push('/dashboard'); setOpen(false); }} className="w-full text-left relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground">
            Go to Dashboard
          </button>
          <button onClick={() => { router.push('/dashboard/models'); setOpen(false); }} className="w-full text-left relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground">
            Manage Data Models
          </button>
        </div>
      </div>
      {/* Backdrop click to close */}
      <div className="absolute inset-0 -z-10" onClick={() => setOpen(false)}></div>
    </div>
  );
}

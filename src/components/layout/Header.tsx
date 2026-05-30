'use client';

import React from 'react';
import { Search, Bell, UserCircle } from 'lucide-react';
import { ThemeToggle } from '../ui/theme-toggle';

export function Header() {
  return (
    <header className="glass sticky top-0 z-30 flex h-14 items-center gap-4 px-4 sm:px-6">
      {/* Mobile menu button could go here */}
      
      <div className="flex flex-1 items-center gap-4">
        <button 
          className="inline-flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 hover:bg-muted border border-border/50 rounded-md px-3 py-1.5 w-full max-w-sm transition-colors"
          onClick={() => {
            // Trigger command palette
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
          }}
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search documentation...</span>
          <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
            <span className="text-xs">⌘</span>K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-4">
        <button className="text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="h-5 w-5" />
        </button>
        <ThemeToggle />
        <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 text-primary cursor-pointer">
          <UserCircle className="h-5 w-5" />
        </div>
      </div>
    </header>
  );
}

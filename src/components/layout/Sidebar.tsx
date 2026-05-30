'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Database, Settings, ArrowLeftRight } from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Data Models', href: '/dashboard/models', icon: Database },
  { name: 'Workflows', href: '/dashboard/workflows', icon: ArrowLeftRight },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r border-border bg-card/30 backdrop-blur-xl md:flex">
      <div className="flex h-14 items-center border-b border-border/40 px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
            <span className="text-white text-xs font-bold">AF</span>
          </div>
          <span>AppForge</span>
        </Link>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="grid gap-1 px-2">
          {navigation.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-border/40">
        <div className="glass-card rounded-md p-4 text-xs">
          <p className="font-semibold mb-1">AppForge AI Beta</p>
          <p className="text-muted-foreground">Version 0.1.0</p>
        </div>
      </div>
    </aside>
  );
}

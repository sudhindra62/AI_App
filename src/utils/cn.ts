/**
 * cn.ts — className Utility
 *
 * ARCHITECTURE NOTE:
 * Combines clsx (conditional classNames) with tailwind-merge (deduplication).
 * This is the ONLY way to compose dynamic Tailwind classNames in this project.
 *
 * Usage:
 *   import { cn } from '@/utils/cn';
 *   <div className={cn('base-class', isActive && 'active-class', className)} />
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function Tabs({
  value,
  onValueChange,
  tabs,
  className,
}: {
  value: string;
  onValueChange: (val: string) => void;
  tabs: Array<{ value: string; label: string }>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'inline-flex w-full rounded-[var(--radius-button)] bg-[var(--color-surface-2)] p-1 border border-[var(--color-border)]',
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onValueChange(tab.value)}
            className={cn(
              'flex-1 min-h-[40px] rounded-[var(--radius-input)] px-3 text-sm font-medium transition-all cursor-pointer',
              active
                ? 'bg-[var(--color-accent)] text-white shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

import * as React from 'react';
import { cn } from '@/lib/utils';

export function Progress({
  value = 0,
  className,
  indicatorClassName,
}: {
  value?: number;
  className?: string;
  indicatorClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        'relative h-2.5 w-full overflow-hidden rounded-[var(--radius-pill)] bg-[var(--color-surface-3)]',
        className
      )}
    >
      <div
        className={cn(
          'h-full rounded-[var(--radius-pill)] bg-[var(--color-accent)] transition-all duration-300',
          indicatorClassName
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

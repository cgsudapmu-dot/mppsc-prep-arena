'use client';

import { Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StreakFlame({
  streak,
  size = 'sm',
}: {
  streak: number;
  size?: 'sm' | 'lg';
}) {
  const isHot = streak >= 7;
  return (
    <div className="inline-flex items-center gap-1">
      <Flame
        className={cn(
          'text-[var(--color-flame)]',
          size === 'lg' ? 'h-6 w-6' : 'h-4 w-4',
          isHot && 'animate-pulse'
        )}
        fill="currentColor"
      />
      <span
        className={cn(
          'font-display font-bold',
          size === 'lg' ? 'text-xl' : 'text-xs'
        )}
      >
        {streak}
      </span>
    </div>
  );
}

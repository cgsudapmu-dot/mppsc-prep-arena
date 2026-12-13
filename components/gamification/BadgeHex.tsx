'use client';

import { cn } from '@/lib/utils';

export function BadgeHex({
  icon,
  earned,
  size = 'md',
}: {
  icon: string;
  earned: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'lg' ? 'h-20 w-20 text-4xl' : size === 'sm' ? 'h-12 w-12 text-xl' : 'h-16 w-16 text-3xl';

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-2xl border transition-all',
        dims,
        earned
          ? 'border-[var(--color-reward-gold)]/50 bg-[var(--color-accent)]/15 shadow-[var(--shadow-glow)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface-2)] grayscale opacity-40'
      )}
    >
      <span>{icon}</span>
    </div>
  );
}

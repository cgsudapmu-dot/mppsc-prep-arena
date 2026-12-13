'use client';

import { Coins } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { XPBar } from '@/components/gamification/XPBar';
import { StreakFlame } from '@/components/gamification/StreakFlame';

export function StatusBar() {
  const { profile } = useAuthStore();
  const xp = profile?.xp ?? 0;
  const streak = profile?.streak ?? 0;
  const coins = profile?.coins ?? 0;

  return (
    <div className="sticky top-14 z-20 flex h-10 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 backdrop-blur-md">
      <div className="flex-1 max-w-[190px]">
        <XPBar xp={xp} compact />
      </div>

      <div className="flex items-center gap-4">
        <StreakFlame streak={streak} size="sm" />
        <div className="inline-flex items-center gap-1 text-xs font-display font-bold text-[var(--color-reward-gold)]">
          <Coins className="h-4 w-4" />
          <span>{coins}</span>
        </div>
      </div>
    </div>
  );
}

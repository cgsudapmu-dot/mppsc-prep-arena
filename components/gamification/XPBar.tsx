'use client';

import { Progress } from '@/components/ui/progress';
import { nextLevelXp } from '@/lib/xp';
import { t } from '@/lib/i18n';
import { useUIStore } from '@/store/uiStore';

export function XPBar({ xp, compact = false }: { xp: number; compact?: boolean }) {
  const { lang } = useUIStore();
  const info = nextLevelXp(xp);

  if (compact) {
    return (
      <div className="flex items-center gap-2 min-w-[110px]">
        <span className="font-display text-xs font-bold text-[var(--color-glow)] whitespace-nowrap">
          {t('levelShort', lang)} {info.level}
        </span>
        <Progress value={info.pct} className="h-2 flex-1" />
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-display font-bold text-[var(--color-glow)]">
          {t('levelShort', lang)} {info.level}
        </span>
        <span className="text-[var(--color-text-secondary)] font-display">
          {info.xpIntoLevel} / {info.xpNeededForNext} XP {t('xpToNextLevel', lang)} {info.level + 1}
        </span>
      </div>
      <Progress value={info.pct} className="h-2.5" />
    </div>
  );
}

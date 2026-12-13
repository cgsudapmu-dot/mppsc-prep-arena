'use client';

import { CheckCircle2, Circle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import type { DailyQuest } from '@/types';
import { useUIStore } from '@/store/uiStore';

export function DailyQuestCard({ item }: { item: DailyQuest }) {
  const { lang } = useUIStore();
  const q = item.quest;
  if (!q) return null;

  const desc = lang === 'hi' ? q.description_hi : q.description_en;
  const pct = Math.min(100, Math.round((item.progress / Math.max(1, q.target)) * 100));

  return (
    <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      {item.completed ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success)]" />
      ) : (
        <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-text-muted)]" />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium truncate">{desc}</p>
          <Badge variant={item.completed ? 'success' : 'default'}>
            +{q.reward_xp} XP
          </Badge>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Progress value={pct} className="h-2 flex-1" />
          <span className="font-display text-xs text-[var(--color-text-secondary)]">
            {item.progress}/{q.target}
          </span>
        </div>
      </div>
    </div>
  );
}

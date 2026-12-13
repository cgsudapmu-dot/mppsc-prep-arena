'use client';

import { BadgeHex } from './BadgeHex';
import type { Badge } from '@/types';
import { useUIStore } from '@/store/uiStore';

export function BadgeCard({
  badge,
  earned,
  awardedAt,
  onClick,
}: {
  badge: Badge;
  earned: boolean;
  awardedAt?: string;
  onClick?: () => void;
}) {
  const { lang } = useUIStore();
  const name = lang === 'hi' ? badge.name_hi : badge.name_en;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[100px] flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-center transition hover:border-[var(--color-accent)] cursor-pointer"
    >
      <BadgeHex icon={badge.icon} earned={earned} size="sm" />
      <span className="line-clamp-2 text-xs font-semibold leading-tight">{name}</span>
      {earned && awardedAt && (
        <span className="text-[10px] text-[var(--color-success)]">
          {new Date(awardedAt).toLocaleDateString()}
        </span>
      )}
    </button>
  );
}

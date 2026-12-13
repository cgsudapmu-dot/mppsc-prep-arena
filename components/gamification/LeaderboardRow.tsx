import { cn } from '@/lib/utils';

export function LeaderboardRow({
  rank,
  name,
  xp,
  level,
  isCurrentUser = false,
}: {
  rank: number;
  name: string;
  xp: number;
  level?: number;
  isCurrentUser?: boolean;
}) {
  const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-[var(--radius-card)] border px-3.5 py-2.5',
        isCurrentUser
          ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/15'
          : 'border-[var(--color-border)] bg-[var(--color-surface)]'
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-8 text-center font-display text-sm font-bold">{medal}</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {name} {isCurrentUser ? '(You)' : ''}
          </p>
          {level !== undefined && (
            <p className="text-xs text-[var(--color-text-secondary)]">Lvl {level}</p>
          )}
        </div>
      </div>
      <span className="font-display text-sm font-bold text-[var(--color-reward-gold)]">
        {xp.toLocaleString()} XP
      </span>
    </div>
  );
}

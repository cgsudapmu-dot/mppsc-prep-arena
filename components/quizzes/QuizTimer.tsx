'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { formatDuration } from '@/lib/utils';

export function QuizTimer({
  initialSeconds,
  onExpire,
}: {
  initialSeconds: number;
  onExpire: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpire();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, onExpire]);

  const urgent = secondsLeft < 60;

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1 font-display text-xs font-bold ${
        urgent
          ? 'border-[var(--color-danger)] bg-[var(--color-danger)]/15 text-[var(--color-danger)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-glow)]'
      }`}
    >
      <Clock className="h-3.5 w-3.5" />
      <span>{formatDuration(secondsLeft)}</span>
    </div>
  );
}

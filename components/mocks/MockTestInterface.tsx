'use client';

import { useState, useCallback } from 'react';
import { Grid3X3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MCQCard } from '@/components/mcqs/MCQCard';
import { QuizTimer } from '@/components/quizzes/QuizTimer';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { MCQ } from '@/types';

export function MockTestInterface({
  mcqs,
  durationSec,
  onSubmit,
}: {
  mcqs: MCQ[];
  durationSec: number;
  onSubmit: (answers: Record<number, number>) => void;
}) {
  const { lang } = useUIStore();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [paletteOpen, setPaletteOpen] = useState(false);

  const handleSubmit = useCallback(() => {
    onSubmit(answers);
  }, [answers, onSubmit]);

  if (mcqs.length === 0) return null;

  const current = mcqs[index];

  const toggleMark = () => {
    setMarked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-xs font-bold text-[var(--color-text-secondary)]">
          Q {index + 1} / {mcqs.length}
        </span>
        <div className="flex items-center gap-2">
          <QuizTimer initialSeconds={durationSec} onExpire={handleSubmit} />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setPaletteOpen(true)}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <MCQCard
        mcq={current}
        selectedIndex={answers[index] ?? null}
        showFeedback={false}
        lang={lang}
        showNegativeBadge
        onSelect={(optIdx) =>
          setAnswers((prev) => ({ ...prev, [index]: optIdx }))
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={toggleMark}
        >
          {marked.has(index) ? 'Unmark' : t('markForReview', lang)}
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            {t('previous', lang)}
          </Button>
          {index < mcqs.length - 1 ? (
            <Button
              type="button"
              onClick={() => setIndex((i) => Math.min(mcqs.length - 1, i + 1))}
            >
              {t('next', lang)}
            </Button>
          ) : (
            <Button type="button" onClick={handleSubmit}>
              {t('submit', lang)}
            </Button>
          )}
        </div>
      </div>

      <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <DialogTitle>{t('questionPalette', lang)}</DialogTitle>
        <div className="mt-4 grid grid-cols-5 gap-2 max-h-72 overflow-y-auto">
          {mcqs.map((_, i) => {
            const isAnswered = answers[i] !== undefined;
            const isMarked = marked.has(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setIndex(i);
                  setPaletteOpen(false);
                }}
                className={cn(
                  'flex h-11 items-center justify-center rounded-[var(--radius-input)] border text-xs font-bold cursor-pointer',
                  i === index && 'ring-2 ring-[var(--color-accent)]',
                  isMarked
                    ? 'border-[var(--color-warning)] bg-[var(--color-warning)]/20 text-[var(--color-warning)]'
                    : isAnswered
                    ? 'border-[var(--color-success)] bg-[var(--color-success)]/20 text-[var(--color-success)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface-2)]'
                )}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </Dialog>
    </div>
  );
}

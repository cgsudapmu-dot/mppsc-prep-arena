'use client';

import { Bookmark, Flag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { MCQ, Lang } from '@/types';
import { t } from '@/lib/i18n';

export function MCQCard({
  mcq,
  selectedIndex,
  showFeedback,
  lang,
  onSelect,
  onToggleBookmark,
  isBookmarked = false,
  showNegativeBadge = false,
}: {
  mcq: MCQ;
  selectedIndex: number | null;
  showFeedback: boolean;
  lang: Lang;
  onSelect: (index: number) => void;
  onToggleBookmark?: () => void;
  isBookmarked?: boolean;
  showNegativeBadge?: boolean;
}) {
  const question = (lang === 'hi' && mcq.question_hi) || mcq.question_en;
  const options =
    lang === 'hi' && mcq.options_hi && mcq.options_hi.length === 4
      ? mcq.options_hi
      : mcq.options_en;
  const explanation = (lang === 'hi' && mcq.explanation_hi) || mcq.explanation_en;

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{mcq.difficulty.toUpperCase()}</Badge>
            {showNegativeBadge && <Badge variant="warning">−1 if wrong</Badge>}
          </div>
          <div className="flex items-center gap-1">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={onToggleBookmark}
                className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[var(--color-surface-2)] cursor-pointer"
                aria-label="Bookmark question"
              >
                <Bookmark
                  className={cn(
                    'h-4 w-4',
                    isBookmarked
                      ? 'fill-[var(--color-reward-gold)] text-[var(--color-reward-gold)]'
                      : 'text-[var(--color-text-secondary)]'
                  )}
                />
              </button>
            )}
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[var(--color-surface-2)] cursor-pointer"
              aria-label="Report question"
            >
              <Flag className="h-4 w-4 text-[var(--color-text-secondary)]" />
            </button>
          </div>
        </div>

        <p className="text-base font-medium leading-relaxed">{question}</p>

        <div className="space-y-2.5">
          {options.map((opt, idx) => {
            const isSelected = selectedIndex === idx;
            const isCorrect = idx === mcq.correct_index;

            let optionStyle =
              'border-[var(--color-border)] bg-[var(--color-surface-2)] hover:border-[var(--color-accent)]';
            if (showFeedback) {
              if (isCorrect) {
                optionStyle =
                  'border-[var(--color-success)] bg-[var(--color-success)]/15 text-[var(--color-success)]';
              } else if (isSelected && !isCorrect) {
                optionStyle =
                  'border-[var(--color-danger)] bg-[var(--color-danger)]/15 text-[var(--color-danger)]';
              }
            } else if (isSelected) {
              optionStyle =
                'border-[var(--color-accent)] bg-[var(--color-accent)]/20';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={showFeedback}
                onClick={() => onSelect(idx)}
                className={cn(
                  'flex min-h-[48px] w-full items-center gap-3 rounded-[var(--radius-button)] border px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer',
                  optionStyle
                )}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1">{opt}</span>
              </button>
            );
          })}
        </div>

        {showFeedback && explanation && (
          <div className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            <span className="font-semibold text-[var(--color-text-primary)]">
              {t('explanation', lang)}:{' '}
            </span>
            {explanation}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

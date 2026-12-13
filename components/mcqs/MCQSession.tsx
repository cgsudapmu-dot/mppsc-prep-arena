'use client';

import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { MCQCard } from './MCQCard';
import { MCQResult } from './MCQResult';
import { formatDuration } from '@/lib/utils';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { MCQ } from '@/types';

export function MCQSession({
  mcqs,
  mode = 'practice',
  onAnswer,
  onComplete,
}: {
  mcqs: MCQ[];
  mode?: 'practice' | 'quiz';
  onAnswer?: (mcq: MCQ, selectedIndex: number, isCorrect: boolean, timeSec: number) => void;
  onComplete?: (stats: { total: number; correct: number; wrong: number; durationSec: number }) => void;
}) {
  const { lang } = useUIStore();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer);
  }, [finished]);

  if (mcqs.length === 0) {
    return null;
  }

  if (finished) {
    const correct = mcqs.filter((m, idx) => answers[idx] === m.correct_index).length;
    const wrong = Object.keys(answers).length - correct;
    return (
      <MCQResult
        total={mcqs.length}
        correct={correct}
        wrong={wrong}
        onRestart={() => {
          setAnswers({});
          setIndex(0);
          setElapsed(0);
          setFinished(false);
        }}
      />
    );
  }

  const current = mcqs[index];
  const selected = answers[index] ?? null;
  const showFeedback = mode === 'practice' && selected !== null;
  const pct = Math.round(((index + 1) / mcqs.length) * 100);

  const handleSelect = (optIdx: number) => {
    if (showFeedback) return;
    setAnswers((prev) => ({ ...prev, [index]: optIdx }));
    const isCorrect = optIdx === current.correct_index;
    onAnswer?.(current, optIdx, isCorrect, elapsed);
  };

  const handleFinish = () => {
    setFinished(true);
    const correct = mcqs.filter((m, idx) => answers[idx] === m.correct_index).length;
    const wrong = Object.keys(answers).length - correct;
    onComplete?.({ total: mcqs.length, correct, wrong, durationSec: elapsed });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-xs font-bold text-[var(--color-text-secondary)]">
          Q {index + 1} / {mcqs.length}
        </span>
        <div className="flex items-center gap-1.5 font-display text-xs font-bold text-[var(--color-glow)]">
          <Clock className="h-3.5 w-3.5" />
          <span>{formatDuration(elapsed)}</span>
        </div>
      </div>

      <Progress value={pct} className="h-2" />

      <MCQCard
        mcq={current}
        selectedIndex={selected}
        showFeedback={showFeedback}
        lang={lang}
        onSelect={handleSelect}
      />

      <div className="flex items-center justify-between gap-2">
        <Button
          variant="secondary"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
        >
          {t('previous', lang)}
        </Button>

        {index < mcqs.length - 1 ? (
          <Button onClick={() => setIndex((i) => Math.min(mcqs.length - 1, i + 1))}>
            {t('next', lang)}
          </Button>
        ) : (
          <Button onClick={handleFinish}>{t('submit', lang)}</Button>
        )}
      </div>
    </div>
  );
}

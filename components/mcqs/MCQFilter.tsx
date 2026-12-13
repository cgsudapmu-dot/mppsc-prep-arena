'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Subject, Difficulty } from '@/types';

export function MCQFilter({
  subjects,
  subjectId,
  difficulty,
  mode,
  count,
  onSubjectChange,
  onDifficultyChange,
  onModeChange,
  onCountChange,
  onStart,
}: {
  subjects: Subject[];
  subjectId: string;
  difficulty: Difficulty | 'all';
  mode: 'practice' | 'quiz';
  count: number;
  onSubjectChange: (id: string) => void;
  onDifficultyChange: (d: Difficulty | 'all') => void;
  onModeChange: (m: 'practice' | 'quiz') => void;
  onCountChange: (c: number) => void;
  onStart: () => void;
}) {
  const { lang } = useUIStore();

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--color-text-secondary)]">
            {t('selectSubject', lang)}
          </label>
          <select
            value={subjectId}
            onChange={(e) => onSubjectChange(e.target.value)}
            className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm"
          >
            <option value="all">{t('all', lang)}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {lang === 'hi' ? s.name_hi : s.name_en}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--color-text-secondary)]">
            {t('difficulty', lang)}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
              <Button
                key={d}
                type="button"
                size="sm"
                variant={difficulty === d ? 'default' : 'secondary'}
                onClick={() => onDifficultyChange(d)}
              >
                {d === 'all' ? t('all', lang) : t(d, lang)}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--color-text-secondary)]">
            {t('mode', lang)}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              size="sm"
              variant={mode === 'practice' ? 'default' : 'secondary'}
              onClick={() => onModeChange('practice')}
            >
              {t('practiceMode', lang)}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'quiz' ? 'default' : 'secondary'}
              onClick={() => onModeChange('quiz')}
            >
              {t('quizMode', lang)}
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--color-text-secondary)]">
            {t('questionCount', lang)}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[10, 20, 50].map((c) => (
              <Button
                key={c}
                type="button"
                size="sm"
                variant={count === c ? 'default' : 'secondary'}
                onClick={() => onCountChange(c)}
              >
                {c} Q
              </Button>
            ))}
          </div>
        </div>

        <Button className="w-full" onClick={onStart}>
          {t('startSession', lang)}
        </Button>
      </CardContent>
    </Card>
  );
}

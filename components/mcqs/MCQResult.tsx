'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';

export function MCQResult({
  total,
  correct,
  wrong,
  onRestart,
  onBack,
}: {
  total: number;
  correct: number;
  wrong: number;
  onRestart?: () => void;
  onBack?: () => void;
}) {
  const { lang } = useUIStore();
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <Card>
      <CardContent className="p-6 text-center space-y-4">
        <div className="text-4xl">🦉🎯</div>
        <h2 className="font-display text-xl font-bold">{t('sessionComplete', lang)}</h2>
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="rounded-[var(--radius-input)] bg-[var(--color-success)]/15 p-3">
            <p className="font-display text-xl font-bold text-[var(--color-success)]">{correct}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{t('correct', lang)}</p>
          </div>
          <div className="rounded-[var(--radius-input)] bg-[var(--color-danger)]/15 p-3">
            <p className="font-display text-xl font-bold text-[var(--color-danger)]">{wrong}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{t('wrong', lang)}</p>
          </div>
          <div className="rounded-[var(--radius-input)] bg-[var(--color-accent)]/15 p-3">
            <p className="font-display text-xl font-bold text-[var(--color-glow)]">{accuracy}%</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{t('accuracy', lang)}</p>
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          {onRestart && (
            <Button variant="secondary" className="flex-1" onClick={onRestart}>
              {t('retry', lang)}
            </Button>
          )}
          {onBack && (
            <Button className="flex-1" onClick={onBack}>
              {t('continue', lang)}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

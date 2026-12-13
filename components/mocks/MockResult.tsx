'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MockAnalysis } from './MockAnalysis';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Mock } from '@/types';
import Link from 'next/link';

export function MockResult({ mock }: { mock: Mock }) {
  const { lang } = useUIStore();

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-5 text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
            {t('totalScore', lang)} (3R − 1W)
          </p>
          <p className="font-display text-4xl font-extrabold text-[var(--color-reward-gold)]">
            {mock.score ?? 0}
          </p>
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="rounded-[var(--radius-input)] bg-[var(--color-success)]/15 p-2.5">
              <p className="font-display text-lg font-bold text-[var(--color-success)]">
                {mock.raw_correct}
              </p>
              <p className="text-[11px] text-[var(--color-text-secondary)]">
                {t('correct', lang)}
              </p>
            </div>
            <div className="rounded-[var(--radius-input)] bg-[var(--color-danger)]/15 p-2.5">
              <p className="font-display text-lg font-bold text-[var(--color-danger)]">
                {mock.raw_wrong}
              </p>
              <p className="text-[11px] text-[var(--color-text-secondary)]">
                {t('wrong', lang)}
              </p>
            </div>
            <div className="rounded-[var(--radius-input)] bg-[var(--color-surface-2)] p-2.5">
              <p className="font-display text-lg font-bold">
                {mock.raw_unattempted}
              </p>
              <p className="text-[11px] text-[var(--color-text-secondary)]">
                {t('unattempted', lang)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <MockAnalysis breakdown={mock.breakdown_json} />

      <Link href="/mcqs" className="block">
        <Button className="w-full">{t('generatePracticeMcqs', lang)}</Button>
      </Link>
    </div>
  );
}

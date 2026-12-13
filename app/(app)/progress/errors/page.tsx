'use client';

import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { MCQCard } from '@/components/mcqs/MCQCard';
import { createClient } from '@/lib/supabase/client';
import { reviewCard } from '@/lib/srs';
import { useXp } from '@/hooks/useXp';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { SRSCard } from '@/types';

export default function ErrorNotebookPage() {
  const { lang } = useUIStore();
  const { awardXp } = useXp();
  const [cards, setCards] = useState<SRSCard[]>([]);
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('srs_queue')
        .select('*, mcq:mcqs(*)')
        .order('due_date', { ascending: true });
      if (data) setCards(data as SRSCard[]);
    };
    load();
  }, []);

  const handleRate = async (quality: number) => {
    if (reviewIdx === null) return;
    const card = cards[reviewIdx];
    const next = reviewCard(card, quality);
    const supabase = createClient();

    await supabase
      .from('srs_queue')
      .update({
        ...next,
        last_reviewed_at: new Date().toISOString(),
      })
      .eq('id', card.id);

    await awardXp('SRS_REVIEW');
    setSelected(null);
    if (reviewIdx < cards.length - 1) {
      setReviewIdx(reviewIdx + 1);
    } else {
      setReviewIdx(null);
    }
  };

  if (reviewIdx !== null && cards[reviewIdx]?.mcq) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-display text-xs font-bold">
            SRS {reviewIdx + 1} / {cards.length}
          </span>
          <Button size="sm" variant="ghost" onClick={() => setReviewIdx(null)}>
            {t('close', lang)}
          </Button>
        </div>

        <MCQCard
          mcq={cards[reviewIdx].mcq!}
          selectedIndex={selected}
          showFeedback={selected !== null}
          lang={lang}
          onSelect={setSelected}
        />

        {selected !== null && (
          <div className="grid grid-cols-3 gap-2">
            <Button variant="destructive" onClick={() => handleRate(1)}>
              Again
            </Button>
            <Button variant="secondary" onClick={() => handleRate(3)}>
              Hard
            </Button>
            <Button onClick={() => handleRate(5)}>Easy</Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">{t('errorNotebook', lang)}</h2>
        {cards.length > 0 && (
          <Button size="sm" onClick={() => setReviewIdx(0)}>
            <RotateCcw className="h-4 w-4" />
            <span>{t('reviewNow', lang)}</span>
          </Button>
        )}
      </div>

      {cards.length === 0 ? (
        <EmptyState
          title={t('errorNotebook', lang)}
          description="Wrong answers in practice, quizzes, and mocks are queued here for spaced repetition."
        />
      ) : (
        <div className="space-y-2">
          {cards.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-3.5 flex items-center justify-between gap-2">
                <p className="text-sm font-medium line-clamp-2">
                  {c.mcq?.question_en ?? 'Queued MCQ'}
                </p>
                <Badge variant="secondary">Due: {c.due_date}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

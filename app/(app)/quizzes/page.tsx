'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { History, RotateCcw } from 'lucide-react';
import { QuizCard } from '@/components/quizzes/QuizCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Quiz } from '@/types';

export default function QuizzesPage() {
  const { lang } = useUIStore();
  const [savedQuizzes, setSavedQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('quizzes')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(15);
      if (data) setSavedQuizzes(data as Quiz[]);
    };
    load();
  }, []);

  const quizzes = [
    {
      id: 'daily',
      title: t('dailyQuiz', lang),
      description: '10 mixed MPPSC Prelims questions',
      questionCount: 10,
      durationMin: 8,
      xpReward: 30,
    },
    {
      id: 'weekly',
      title: t('weeklyQuiz', lang),
      description: '30-question Sunday cumulative challenge',
      questionCount: 30,
      durationMin: 25,
      xpReward: 75,
    },
    {
      id: 'topic',
      title: t('topicQuizzes', lang),
      description: '10-question focused topic check',
      questionCount: 10,
      durationMin: 10,
      xpReward: 30,
    },
    {
      id: 'boss',
      title: t('bossBattles', lang),
      description: '50-question end-of-unit boss battle',
      questionCount: 50,
      durationMin: 50,
      xpReward: 120,
    },
  ];

  return (
    <div className="space-y-5">
      <h2 className="font-display text-lg font-bold">{t('quizzesTitle', lang)}</h2>
      <div className="space-y-3">
        {quizzes.map((q) => (
          <QuizCard key={q.id} {...q} />
        ))}
      </div>

      {savedQuizzes.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--color-text-secondary)] flex items-center gap-1.5">
            <History className="h-4 w-4 text-[var(--color-accent)]" />
            <span>Saved AI &amp; Past Quizzes (Redo Anytime)</span>
          </h3>
          <div className="space-y-2">
            {savedQuizzes.map((qz) => (
              <Card key={qz.id}>
                <CardContent className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold capitalize">
                      {qz.type} Quiz ({qz.mcq_ids?.length ?? 5} Q)
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                      <span>{new Date(qz.created_at).toLocaleDateString()}</span>
                      {qz.score !== null && (
                        <Badge variant="success">
                          Last Score: {qz.score}/{qz.max_score ?? qz.mcq_ids?.length}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Link href={`/quizzes/${qz.id}`}>
                    <Button size="sm" variant="secondary">
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Redo</span>
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

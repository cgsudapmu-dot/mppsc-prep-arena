'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MCQSession } from '@/components/mcqs/MCQSession';
import { Skeleton } from '@/components/shared/Skeleton';
import { createClient } from '@/lib/supabase/client';
import { useXp } from '@/hooks/useXp';
import type { MCQ } from '@/types';

export default function QuizSessionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { awardXp } = useXp();
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [loading, setLoading] = useState(true);

  const limit = id === 'boss' ? 50 : id === 'weekly' ? 30 : 10;

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const isTemplate = ['daily', 'weekly', 'topic', 'boss'].includes(id);
        if (!isTemplate) {
          const { data: quizRow } = await supabase
            .from('quizzes')
            .select('mcq_ids')
            .eq('id', id)
            .maybeSingle();

          if (quizRow?.mcq_ids && quizRow.mcq_ids.length > 0) {
            const { data: savedMcqs } = await supabase
              .from('mcqs')
              .select('*')
              .in('id', quizRow.mcq_ids);
            if (savedMcqs) {
              setMcqs(savedMcqs as MCQ[]);
              return;
            }
          }
        }
        const { data } = await supabase.from('mcqs').select('*').limit(limit);
        if (data) setMcqs(data as MCQ[]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, limit]);

  const handleComplete = async (stats: {
    total: number;
    correct: number;
    wrong: number;
    durationSec: number;
  }) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase.from('quizzes').insert({
        user_id: user.id,
        type: (['daily', 'weekly', 'topic', 'boss'].includes(id) ? id : 'daily') as
          | 'daily'
          | 'weekly'
          | 'topic'
          | 'boss',
        mcq_ids: mcqs.map((m) => m.id),
        ended_at: new Date().toISOString(),
        score: stats.correct,
        max_score: stats.total,
        duration_sec: stats.durationSec,
      });
      await awardXp('QUIZ_COMPLETE');
    }
    router.refresh();
  };

  if (loading) return <Skeleton className="h-72 w-full" />;

  return <MCQSession mcqs={mcqs} mode="quiz" onComplete={handleComplete} />;
}

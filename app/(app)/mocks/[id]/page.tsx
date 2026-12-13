'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MockTestInterface } from '@/components/mocks/MockTestInterface';
import { Skeleton } from '@/components/shared/Skeleton';
import { createClient } from '@/lib/supabase/client';
import { useXp } from '@/hooks/useXp';
import { MOCK_SCORING } from '@/lib/constants';
import type { MCQ } from '@/types';

export default function MockSessionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { awardXp } = useXp();
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [loading, setLoading] = useState(true);

  const isSectional = id === 'sectional';
  const count = isSectional ? 50 : 100;
  const durationSec = isSectional ? 3600 : 7200;

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('mcqs').select('*').limit(count);
        if (data) setMcqs(data as MCQ[]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [count]);

  const handleSubmit = async (answers: Record<number, number>) => {
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;

    const breakdown: Record<
      string,
      { correct: number; wrong: number; unattempted: number; score: number }
    > = {};

    mcqs.forEach((m, idx) => {
      const key = m.subject_id.slice(0, 6);
      if (!breakdown[key]) {
        breakdown[key] = { correct: 0, wrong: 0, unattempted: 0, score: 0 };
      }

      const ans = answers[idx];
      if (ans === undefined) {
        unattempted += 1;
        breakdown[key].unattempted += 1;
      } else if (ans === m.correct_index) {
        correct += 1;
        breakdown[key].correct += 1;
        breakdown[key].score += MOCK_SCORING.CORRECT;
      } else {
        wrong += 1;
        breakdown[key].wrong += 1;
        breakdown[key].score += MOCK_SCORING.WRONG;
      }
    });

    const totalScore = correct * MOCK_SCORING.CORRECT + wrong * MOCK_SCORING.WRONG;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data } = await supabase
        .from('mocks')
        .insert({
          user_id: user.id,
          paper_type: id === 'paper-2' ? 'II' : isSectional ? 'sectional' : 'I',
          mcq_ids: mcqs.map((m) => m.id),
          ended_at: new Date().toISOString(),
          score: totalScore,
          raw_correct: correct,
          raw_wrong: wrong,
          raw_unattempted: unattempted,
          breakdown_json: breakdown,
        })
        .select('id')
        .single();

      await awardXp('MOCK_COMPLETE');
      if (data?.id) {
        router.push(`/mocks/${data.id}/result`);
        return;
      }
    }

    router.push('/mocks');
  };

  if (loading) return <Skeleton className="h-80 w-full" />;

  return <MockTestInterface mcqs={mcqs} durationSec={durationSec} onSubmit={handleSubmit} />;
}

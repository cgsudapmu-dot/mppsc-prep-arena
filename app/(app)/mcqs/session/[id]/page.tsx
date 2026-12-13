'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { MCQSession } from '@/components/mcqs/MCQSession';
import { EmptyState } from '@/components/shared/EmptyState';
import { Skeleton } from '@/components/shared/Skeleton';
import { createClient } from '@/lib/supabase/client';
import { useXp } from '@/hooks/useXp';
import { useStreak } from '@/hooks/useStreak';
import type { MCQ } from '@/types';

const SAMPLE_MCQS: MCQ[] = [
  {
    id: 'sample-1',
    subject_id: 'sub-1',
    topic_id: null,
    difficulty: 'easy',
    question_en: 'The Khajuraho temples were built by the rulers of which dynasty?',
    question_hi: 'खजुराहो मंदिर किस राजवंश के शासकों द्वारा निर्मित हैं?',
    options_en: ['Parmara', 'Chandela', 'Gond', 'Holkar'],
    options_hi: ['परमार', 'चंदेल', 'गोंड', 'होल्कर'],
    correct_index: 1,
    explanation_en: 'Chandela rulers built Khajuraho temples between 950–1050 AD.',
    explanation_hi: 'चंदेल शासकों ने 950–1050 ई. के बीच खजुराहो मंदिर बनवाए।',
    source: 'sample',
    ai_generated: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'sample-2',
    subject_id: 'sub-2',
    topic_id: null,
    difficulty: 'easy',
    question_en: 'The Madhya Pradesh High Court has its principal seat at:',
    question_hi: 'मध्य प्रदेश उच्च न्यायालय का मुख्य स्थान कहाँ है?',
    options_en: ['Bhopal', 'Gwalior', 'Indore', 'Jabalpur'],
    options_hi: ['भोपाल', 'ग्वालियर', 'इंदौर', 'जबलपुर'],
    correct_index: 3,
    explanation_en: 'Principal seat is at Jabalpur (1956); benches at Indore and Gwalior.',
    explanation_hi: 'मुख्य स्थान जबलपुर में है; इंदौर एवं ग्वालियर में बेंच हैं।',
    source: 'sample',
    ai_generated: false,
    created_at: new Date().toISOString(),
  },
];

export default function MCQSessionPage() {
  const searchParams = useSearchParams();
  const { awardXp } = useXp();
  const { touchStreak } = useStreak();
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [loading, setLoading] = useState(true);

  const subjectId = searchParams.get('subjectId') || 'all';
  const difficulty = searchParams.get('difficulty') || 'all';
  const mode = (searchParams.get('mode') as 'practice' | 'quiz') || 'practice';
  const count = Number(searchParams.get('count') || 10);

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        let query = supabase.from('mcqs').select('*').limit(count);
        if (subjectId !== 'all') query = query.eq('subject_id', subjectId);
        if (difficulty !== 'all') query = query.eq('difficulty', difficulty);
        const { data } = await query;
        if (data && data.length > 0) {
          setMcqs(data as MCQ[]);
        } else {
          setMcqs(SAMPLE_MCQS);
        }
      } catch {
        setMcqs(SAMPLE_MCQS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [subjectId, difficulty, count]);

  const handleAnswer = async (
    mcq: MCQ,
    selectedIndex: number,
    isCorrect: boolean,
    timeSec: number
  ) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || mcq.id.startsWith('sample-')) return;

    await supabase.from('mcq_attempts').insert({
      user_id: user.id,
      mcq_id: mcq.id,
      selected_index: selectedIndex,
      is_correct: isCorrect,
      time_spent_sec: timeSec,
      mode,
    });

    if (!isCorrect) {
      await supabase.from('srs_queue').upsert(
        {
          user_id: user.id,
          mcq_id: mcq.id,
          due_date: new Date().toISOString().split('T')[0],
        },
        { onConflict: 'user_id,mcq_id', ignoreDuplicates: true }
      );
    }

    await Promise.all([
      awardXp(isCorrect ? 'MCQ_CORRECT' : 'MCQ_WRONG'),
      touchStreak(),
    ]);
  };

  if (loading) return <Skeleton className="h-72 w-full" />;
  if (mcqs.length === 0) {
    return (
      <EmptyState
        title="No MCQs Found"
        description="Try widening your subject or difficulty filter."
      />
    );
  }

  return <MCQSession mcqs={mcqs} mode={mode} onAnswer={handleAnswer} />;
}

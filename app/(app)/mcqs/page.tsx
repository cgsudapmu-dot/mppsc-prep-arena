'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MCQFilter } from '@/components/mcqs/MCQFilter';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Difficulty, Subject } from '@/types';

export default function MCQsPage() {
  const router = useRouter();
  const { lang } = useUIStore();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState('all');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [mode, setMode] = useState<'practice' | 'quiz'>('practice');
  const [count, setCount] = useState(10);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('subjects').select('*').order('unit_no');
      if (data) setSubjects(data as Subject[]);
    };
    load();
  }, []);

  const handleStart = () => {
    const params = new URLSearchParams({
      subjectId,
      difficulty,
      mode,
      count: String(count),
    });
    router.push(`/mcqs/session/custom?${params.toString()}`);
  };

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-bold">{t('mcqPractice', lang)}</h2>
      <MCQFilter
        subjects={subjects}
        subjectId={subjectId}
        difficulty={difficulty}
        mode={mode}
        count={count}
        onSubjectChange={setSubjectId}
        onDifficultyChange={setDifficulty}
        onModeChange={setMode}
        onCountChange={setCount}
        onStart={handleStart}
      />
    </div>
  );
}

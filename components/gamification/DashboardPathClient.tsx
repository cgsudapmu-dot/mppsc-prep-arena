'use client';

import { useEffect, useState } from 'react';
import { DailyQuestPath } from '@/components/gamification/DailyQuestPath';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';

export function DashboardPathClient({ initialStreak }: { initialStreak: number }) {
  const { user } = useAuthStore();
  const [completedTopicCodes, setCompletedTopicCodes] = useState<string[]>([]);
  const [masteredDays, setMasteredDays] = useState<number[]>([]);
  const [completedDaysCount, setCompletedDaysCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        const localCodes = JSON.parse(
          localStorage.getItem(`mppsc_completed_topic_codes_${user.id}`) || '[]'
        ) as string[];
        const mast = JSON.parse(
          localStorage.getItem(`mppsc_mastered_days_${user.id}`) || '[]'
        ) as number[];
        const compDays = JSON.parse(
          localStorage.getItem(`mppsc_completed_days_${user.id}`) || '[]'
        ) as number[];

        setMasteredDays(mast);
        setCompletedDaysCount(compDays.length);

        const supabase = createClient();
        const { data: prog } = await supabase
          .from('topic_progress')
          .select('topic:topics(code)')
          .eq('user_id', user.id)
          .eq('studied', true);

        const dbCodes = (prog ?? [])
          .map((r) => (r.topic as unknown as { code: string } | null)?.code)
          .filter((c): c is string => Boolean(c));

        setCompletedTopicCodes(Array.from(new Set([...localCodes, ...dbCodes])));
      } catch {
        // ignore
      }
    };

    load();
  }, [user]);

  const currentDay = Math.max(1, completedDaysCount + 1, initialStreak + 1);

  return (
    <DailyQuestPath
      currentDay={currentDay}
      completedTopicCodes={completedTopicCodes}
      masteredDays={masteredDays}
    />
  );
}

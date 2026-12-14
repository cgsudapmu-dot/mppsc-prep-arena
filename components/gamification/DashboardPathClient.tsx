'use client';

import { useEffect, useState } from 'react';
import { DailyQuestPath } from '@/components/gamification/DailyQuestPath';
import { useAuthStore } from '@/store/authStore';

export function DashboardPathClient({ initialStreak }: { initialStreak: number }) {
  const { user } = useAuthStore();
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [masteredDays, setMasteredDays] = useState<number[]>([]);

  useEffect(() => {
    if (!user) return;
    try {
      const comp = JSON.parse(
        localStorage.getItem(`mppsc_completed_days_${user.id}`) || '[]'
      ) as number[];
      const mast = JSON.parse(
        localStorage.getItem(`mppsc_mastered_days_${user.id}`) || '[]'
      ) as number[];
      setCompletedDays(comp);
      setMasteredDays(mast);
    } catch {
      // ignore storage errors
    }
  }, [user]);

  const currentDay = Math.max(1, completedDays.length + 1, initialStreak + 1);

  return (
    <DailyQuestPath
      currentDay={currentDay}
      completedDays={completedDays}
      masteredDays={masteredDays}
    />
  );
}

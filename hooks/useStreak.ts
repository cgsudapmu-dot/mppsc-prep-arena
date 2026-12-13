'use client';

import { useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';

export function useStreak() {
  const { profile, setProfile } = useAuthStore();

  const touchStreak = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase.rpc('touch_streak');
    if (error || !data) return null;

    const res = data as {
      streak: number;
      longest_streak: number;
      frozen_streaks: number;
      updated: boolean;
    };

    if (profile) {
      setProfile({
        ...profile,
        streak: res.streak,
        longest_streak: res.longest_streak,
        frozen_streaks: res.frozen_streaks,
      });
    }

    return res;
  }, [profile, setProfile]);

  return {
    streak: profile?.streak ?? 0,
    longestStreak: profile?.longest_streak ?? 0,
    frozenStreaks: profile?.frozen_streaks ?? 0,
    touchStreak,
  };
}

'use client';

import { useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { XP_RULES, type XPReason } from '@/lib/xp';
import { toast } from 'sonner';

export function useXp() {
  const { profile, setProfile } = useAuthStore();
  const { showLevelUp } = useUIStore();

  const awardXp = useCallback(
    async (amountOrReason: number | XPReason, reasonLabel?: string) => {
      const amount =
        typeof amountOrReason === 'number'
          ? amountOrReason
          : XP_RULES[amountOrReason];
      const reason =
        reasonLabel ??
        (typeof amountOrReason === 'string' ? amountOrReason : 'STUDY_ACTION');

      const supabase = createClient();
      const { data, error } = await supabase.rpc('award_xp', {
        amount,
        reason,
      });

      if (error || !data) {
        return null;
      }

      const res = data as {
        xp: number;
        level: number;
        coins: number;
        leveled_up: boolean;
      };

      if (profile) {
        setProfile({
          ...profile,
          xp: res.xp,
          level: res.level,
          coins: res.coins,
        });
      }

      toast.success(`+${amount} XP`, { duration: 1800 });

      if (res.leveled_up) {
        showLevelUp(res.level, res.xp);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate([100, 50, 150]);
        }
      }

      return res;
    },
    [profile, setProfile, showLevelUp]
  );

  return { awardXp };
}

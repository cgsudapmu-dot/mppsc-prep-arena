'use client';

import { useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { XP_RULES, type XPReason } from '@/lib/xp';
import { checkAndAwardBadges } from '@/lib/awardBadges';
import { notify } from '@/lib/toast';

export function useXp() {
  const { profile, setProfile } = useAuthStore();
  const { showLevelUp, enqueueBadges } = useUIStore();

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

      notify.xp(`+${amount} XP`);

      if (res.leveled_up) {
        showLevelUp(res.level, res.xp);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate([100, 50, 150]);
        }
      }

      if (profile?.id) {
        checkAndAwardBadges(profile.id)
          .then((unlocked) => {
            if (unlocked.length > 0) {
              enqueueBadges(unlocked);
            }
          })
          .catch(() => {});
      }

      return res;
    },
    [profile, setProfile, showLevelUp, enqueueBadges]
  );

  return { awardXp };
}

'use client';

import { useEffect, useState } from 'react';
import { BadgeCard } from '@/components/gamification/BadgeCard';
import { BadgeHex } from '@/components/gamification/BadgeHex';
import { Dialog, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import { checkAndAwardBadges } from '@/lib/awardBadges';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Badge, UserBadge } from '@/types';

export default function BadgesPage() {
  const { lang, enqueueBadges } = useUIStore();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [earnedMap, setEarnedMap] = useState<Map<string, string>>(new Map());
  const [selected, setSelected] = useState<Badge | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: b } = await supabase.from('badges').select('*');
      if (b) setBadges(b as Badge[]);

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const newlyUnlocked = await checkAndAwardBadges(user.id).catch(() => []);
        if (newlyUnlocked.length > 0) {
          enqueueBadges(newlyUnlocked);
        }

        const { data: ub } = await supabase
          .from('user_badges')
          .select('badge_id, awarded_at')
          .eq('user_id', user.id);
        if (ub) {
          setEarnedMap(
            new Map((ub as UserBadge[]).map((u) => [u.badge_id, u.awarded_at]))
          );
        }
      }
    };
    load();
  }, [enqueueBadges]);

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-bold">{t('badgesTitle', lang)}</h2>

      <div className="grid grid-cols-3 gap-2.5">
        {badges.map((badge) => (
          <BadgeCard
            key={badge.id}
            badge={badge}
            earned={earnedMap.has(badge.id)}
            awardedAt={earnedMap.get(badge.id)}
            onClick={() => setSelected(badge)}
          />
        ))}
      </div>

      <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        {selected && (
          <div className="flex flex-col items-center text-center space-y-3 pt-2">
            <BadgeHex
              icon={selected.icon}
              earned={earnedMap.has(selected.id)}
              size="lg"
            />
            <DialogTitle className="pr-0">
              {lang === 'hi' ? selected.name_hi : selected.name_en}
            </DialogTitle>
            <DialogDescription>
              {lang === 'hi' ? selected.description_hi : selected.description_en}
            </DialogDescription>
            {earnedMap.has(selected.id) ? (
              <p className="text-xs text-[var(--color-success)]">
                {t('earnedOn', lang)}:{' '}
                {new Date(earnedMap.get(selected.id)!).toLocaleDateString()}
              </p>
            ) : (
              <p className="text-xs text-[var(--color-text-muted)]">{t('locked', lang)}</p>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}

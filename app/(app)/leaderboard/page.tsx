'use client';

import { useEffect, useState } from 'react';
import { Tabs } from '@/components/ui/tabs';
import { LeaderboardRow } from '@/components/gamification/LeaderboardRow';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';

export default function LeaderboardPage() {
  const { lang } = useUIStore();
  const { profile } = useAuthStore();
  const [tab, setTab] = useState('weekly');
  const [rows, setRows] = useState<
    Array<{ id: string; name: string; xp: number; level?: number }>
  >([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      if (tab === 'weekly') {
        const { data } = await supabase
          .from('leaderboard_weekly')
          .select('user_id, xp, rank')
          .order('rank')
          .limit(100);
        if (data) {
          setRows(
            data.map((d) => ({
              id: d.user_id,
              name: `Aspirant ${d.user_id.slice(0, 4)}`,
              xp: d.xp,
            }))
          );
        }
      } else {
        const { data } = await supabase
          .from('profiles')
          .select('id, name, xp, level')
          .eq('leaderboard_opt_in', true)
          .order('xp', { ascending: false })
          .limit(100);
        if (data) setRows(data);
      }
    };
    load();
  }, [tab]);

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-bold">{t('navLeaderboard', lang)}</h2>

      <Tabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: 'weekly', label: t('weeklyTab', lang) },
          { value: 'all', label: t('allTimeTab', lang) },
        ]}
      />

      <div className="space-y-2">
        {rows.length > 0 ? (
          rows.map((r, idx) => (
            <LeaderboardRow
              key={r.id}
              rank={idx + 1}
              name={r.name}
              xp={r.xp}
              level={r.level}
              isCurrentUser={r.id === profile?.id}
            />
          ))
        ) : (
          <LeaderboardRow
            rank={1}
            name={profile?.name ?? 'You'}
            xp={profile?.xp ?? 0}
            level={profile?.level ?? 1}
            isCurrentUser
          />
        )}
      </div>
    </div>
  );
}

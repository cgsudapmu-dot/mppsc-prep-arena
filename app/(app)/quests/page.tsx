'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DailyQuestCard } from '@/components/gamification/DailyQuestCard';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { DailyQuest, Quest } from '@/types';

export default function QuestsPage() {
  const { lang } = useUIStore();
  const [daily, setDaily] = useState<DailyQuest[]>([]);
  const [weekly, setWeekly] = useState<Quest[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: w } = await supabase
        .from('quests')
        .select('*')
        .eq('type', 'weekly');
      if (w) setWeekly(w as Quest[]);

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: d } = await supabase
          .from('daily_quests')
          .select('*, quest:quests(*)')
          .eq('user_id', user.id)
          .eq('date', new Date().toISOString().split('T')[0]);
        if (d) setDaily(d as DailyQuest[]);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-5">
      <h2 className="font-display text-lg font-bold">{t('navQuests', lang)}</h2>

      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
          {t('dailyQuests', lang)}
        </h3>
        {daily.length > 0 ? (
          <div className="space-y-2">
            {daily.map((d) => (
              <DailyQuestCard key={d.id} item={d} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--color-text-muted)]">
            Daily quests are assigned at midnight IST.
          </p>
        )}
      </section>

      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
          {t('weeklyQuests', lang)}
        </h3>
        <div className="space-y-2">
          {weekly.map((q) => (
            <Card key={q.id}>
              <CardContent className="p-3.5 flex items-center justify-between gap-2">
                <p className="text-sm font-medium">
                  {lang === 'hi' ? q.description_hi : q.description_en}
                </p>
                <Badge variant="default">+{q.reward_xp} XP</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

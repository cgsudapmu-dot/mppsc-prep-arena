import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { ArrowRight, BookOpen, Calendar, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { XPBar } from '@/components/gamification/XPBar';
import { StreakFlame } from '@/components/gamification/StreakFlame';
import { DailyQuestCard } from '@/components/gamification/DailyQuestCard';
import { LeaderboardRow } from '@/components/gamification/LeaderboardRow';
import { DashboardPathClient } from '@/components/gamification/DashboardPathClient';
import { createClient } from '@/lib/supabase/server';
import { daysUntilExam } from '@/lib/utils';
import type { DailyQuest, Subject } from '@/types';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  let profile: {
    name: string;
    xp: number;
    level: number;
    streak: number;
    frozen_streaks: number;
    exam_date: string;
  } = {
    name: 'Aspirant',
    xp: 1280,
    level: 4,
    streak: 5,
    frozen_streaks: 1,
    exam_date: '2027-05-02',
  };

  let subjects: Subject[] = [];
  let dailyQuests: DailyQuest[] = [];
  let lastNote: { id: string; title: string; updated_at: string } | null = null;
  let leaderboard: Array<{ user_id: string; xp: number; rank: number }> = [];
  let srsDueCount = 0;

  let isAuthenticated = false;
  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        isAuthenticated = true;
        const [profRes, subRes, questRes, noteRes, lbRes, srsRes] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).single(),
          supabase.from('subjects').select('*').order('unit_no').limit(4),
          supabase
            .from('daily_quests')
            .select('*, quest:quests(*)')
            .eq('user_id', user.id)
            .eq('date', new Date().toISOString().split('T')[0])
            .limit(3),
          supabase
            .from('notes')
            .select('id, title, updated_at')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from('leaderboard_weekly')
            .select('user_id, xp, rank')
            .order('rank')
            .limit(3),
          supabase
            .from('srs_queue')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .lte('due_date', new Date().toISOString().split('T')[0]),
        ]);

        if (profRes.data) profile = profRes.data;
        if (subRes.data) subjects = subRes.data as Subject[];
        if (questRes.data) dailyQuests = questRes.data as DailyQuest[];
        if (noteRes.data) lastNote = noteRes.data;
        if (lbRes.data) leaderboard = lbRes.data;
        if (srsRes.count !== null) srsDueCount = srsRes.count;
      } else {
        const { data: subRes } = await supabase.from('subjects').select('*').order('unit_no').limit(4);
        if (subRes) subjects = subRes as Subject[];
      }
    }
  } catch {
    // Fallback to preview state when Supabase env vars are not yet configured
  }

  if (!isAuthenticated) {
    redirect('/welcome');
  }

  const daysLeft = daysUntilExam(profile.exam_date);

  const fallbackPlan = [
    { code: 'MP_HISTORY_CULTURE', icon: '🏛️', color: '#DC2626', title: 'Major Dynasties of MP', duration: '45 min', xp: 20 },
    { code: 'MP_GEOGRAPHY', icon: '🗺️', color: '#16A34A', title: 'Rivers & Forests of MP', duration: '40 min', xp: 20 },
    { code: 'INDIA_POLITY_ECONOMY', icon: '🏛️', color: '#9333EA', title: 'Fundamental Rights (Art. 12–35)', duration: '50 min', xp: 25 },
  ];

  const weakestTopics = [
    { name: 'MP Panchayati Raj & 73rd Amendment', mastery: 32 },
    { name: 'Constitutional & Statutory Bodies', mastery: 41 },
    { name: 'Major Irrigation Projects of MP', mastery: 48 },
  ];

  return (
    <div className="space-y-5">
      {/* 1. Vibrant Hero Greeting + Streak & XP Card */}
      <Card className="relative overflow-hidden border-[var(--color-accent)]/30 bg-gradient-to-br from-[var(--color-accent)]/15 via-[var(--color-surface)] to-[var(--color-accent-secondary)]/15 shadow-[var(--shadow-raised)]">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[var(--color-accent)]/20 blur-2xl" />
        <CardContent className="relative p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-accent)]">
                <Sparkles className="h-3 w-3" />
                <span>{daysLeft} days to Prelims 2027</span>
              </div>
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                Welcome back, <span className="font-luxury italic text-xl text-[var(--color-accent)]">{profile.name}</span>
              </h2>
            </div>
            <Image
              src="/images/empty-owl.svg"
              alt="Panditji"
              width={60}
              height={52}
              className="shrink-0 drop-shadow-sm"
            />
          </div>

          <div className="flex items-center justify-between rounded-[var(--radius-input)] bg-[var(--color-surface)]/80 px-3 py-2.5 backdrop-blur-sm border border-[var(--color-border)]/60">
            <div className="flex items-center gap-3">
              <StreakFlame streak={profile.streak} size="lg" />
              <div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {profile.streak} day streak · ❄️ {profile.frozen_streaks} freezes
                </p>
                <p className="text-[11px] text-[var(--color-text-muted)] flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Stay consistent every day
                </p>
              </div>
            </div>
            <Link href="/progress/errors">
              <Badge variant="warning" className="gap-1 cursor-pointer">
                <RotateCcw className="h-3 w-3" /> {srsDueCount} SRS
              </Badge>
            </Link>
          </div>
          <XPBar xp={profile.xp} />
        </CardContent>
      </Card>

      {/* 2. Duolingo-Style Daily Level Path */}
      <DashboardPathClient initialStreak={profile.streak} />

      {/* 3. Today's Plan */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
            Today&apos;s Plan
          </h2>
          <Link href="/syllabus" className="text-xs text-[var(--color-glow)] hover:underline">
            Syllabus →
          </Link>
        </div>
        <div className="space-y-2">
          {(subjects.length > 0
            ? subjects.slice(0, 3).map((s) => ({
                code: s.code,
                icon: s.icon,
                color: s.color,
                title: s.name_en,
                duration: `${Math.min(60, s.est_hours * 2)} min`,
                xp: 20,
              }))
            : fallbackPlan
          ).map((item) => (
            <Card key={item.code} className="overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-raised)]">
              <div className="flex items-center justify-between gap-3 p-3.5 border-l-4" style={{ borderLeftColor: item.color }}>
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{item.icon}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {item.duration} · +{item.xp} XP
                    </p>
                  </div>
                </div>
                <Link href={`/syllabus/${item.code}`}>
                  <Button size="sm">Start</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. Daily Quests */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
            Daily Quests
          </h2>
          <Link href="/quests" className="text-xs text-[var(--color-glow)] hover:underline">
            View All →
          </Link>
        </div>
        {dailyQuests.length > 0 ? (
          <div className="space-y-2">
            {dailyQuests.map((dq) => (
              <DailyQuestCard key={dq.id} item={dq} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎯</span>
                <div>
                  <p className="text-sm font-semibold">Solve 20 MCQs Today</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">+20 XP · +10 Coins</p>
                </div>
              </div>
              <Link href="/mcqs">
                <Button size="sm" variant="secondary">Practice</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </section>

      {/* 4. Weakest Topics */}
      <section className="space-y-2.5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
          Weakest Topics
        </h2>
        <div className="space-y-2">
          {weakestTopics.map((topic) => (
            <Card key={topic.name}>
              <CardContent className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{topic.name}</p>
                  <p className="text-xs text-[var(--color-warning)]">
                    Mastery: {topic.mastery}%
                  </p>
                </div>
                <Link href="/mcqs">
                  <Button size="sm" variant="outline">Practice</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. Continue Where You Left Off */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--color-accent)]" />
            Continue Where You Left Off
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {lastNote ? lastNote.title : 'Take your first Daily Quiz'}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {lastNote ? 'Last edited note' : '10 mixed MPPSC Prelims questions'}
            </p>
          </div>
          <Link href={lastNote ? `/notes/${lastNote.id}` : '/quizzes'}>
            <Button size="sm" variant="secondary">
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* 6. Leaderboard Snapshot */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--color-text-secondary)] flex items-center gap-1.5">
            <Trophy className="h-4 w-4 text-[var(--color-reward-gold)]" />
            Leaderboard Snapshot
          </h2>
          <Link href="/leaderboard" className="text-xs text-[var(--color-glow)] hover:underline">
            Top 100 →
          </Link>
        </div>
        <div className="space-y-2">
          {leaderboard.length > 0 ? (
            leaderboard.map((row) => (
              <LeaderboardRow
                key={row.user_id}
                rank={row.rank}
                name={`Aspirant ${row.user_id.slice(0, 4)}`}
                xp={row.xp}
              />
            ))
          ) : (
            <LeaderboardRow rank={1} name={profile.name} xp={profile.xp} level={profile.level} isCurrentUser />
          )}
        </div>
      </section>
    </div>
  );
}

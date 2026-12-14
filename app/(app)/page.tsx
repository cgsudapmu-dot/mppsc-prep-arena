import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { ArrowRight, Calendar, PlayCircle, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { XPBar } from '@/components/gamification/XPBar';
import { StreakFlame } from '@/components/gamification/StreakFlame';
import { DailyQuestCard } from '@/components/gamification/DailyQuestCard';
import { LeaderboardRow } from '@/components/gamification/LeaderboardRow';
import { DashboardPathClient } from '@/components/gamification/DashboardPathClient';
import { createClient } from '@/lib/supabase/server';
import { DAY_PLANS } from '@/lib/studyPlan';
import { daysUntilExam } from '@/lib/utils';
import type { DailyQuest, Subject, Topic } from '@/types';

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
    xp: 0,
    level: 1,
    streak: 0,
    frozen_streaks: 0,
    exam_date: '2027-05-02',
  };

  let todayTopics: Array<{
    code: string;
    icon: string;
    color: string;
    title: string;
    duration: string;
    xp: number;
  }> = [];
  let weakestTopics: Array<{ id: string; name: string; mastery: number; subjectId: string }> = [];
  let dailyQuests: DailyQuest[] = [];
  let lastNote: { id: string; title: string; updated_at: string } | null = null;
  let leaderboard: Array<{ user_id: string; name?: string; xp: number; rank: number }> = [];
  let srsDueCount = 0;
  let isAuthenticated = false;
  let currentDay = 1;

  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        isAuthenticated = true;
        const [
          profRes,
          subRes,
          topRes,
          progRes,
          attemptsRes,
          questRes,
          noteRes,
          lbRes,
          srsRes,
        ] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).single(),
          supabase.from('subjects').select('*').order('unit_no'),
          supabase.from('topics').select('*'),
          supabase.from('topic_progress').select('topic_id').eq('user_id', user.id).eq('studied', true),
          supabase
            .from('mcq_attempts')
            .select('is_correct, mcq:mcqs(topic_id)')
            .eq('user_id', user.id),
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
            .from('profiles')
            .select('id, name, xp')
            .eq('leaderboard_opt_in', true)
            .order('xp', { ascending: false })
            .limit(3),
          supabase
            .from('srs_queue')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .lte('due_date', new Date().toISOString().split('T')[0]),
        ]);

        if (profRes.data) profile = profRes.data;
        if (questRes.data) dailyQuests = questRes.data as DailyQuest[];
        if (noteRes.data) lastNote = noteRes.data;
        if (srsRes.count !== null) srsDueCount = srsRes.count;

        if (lbRes.data) {
          leaderboard = lbRes.data.map((r, i) => ({
            user_id: r.id,
            name: r.name,
            xp: r.xp,
            rank: i + 1,
          }));
        }

        const studiedCount = progRes.data?.length ?? 0;
        currentDay = Math.max(1, Math.min(DAY_PLANS.length, studiedCount + 1, (profile.streak || 0) + 1));

        const subjects = (subRes.data ?? []) as Subject[];
        const subMap = new Map(subjects.map((s) => [s.id, s]));
        const allTopics = (topRes.data ?? []) as Topic[];
        const topByCode = new Map(allTopics.map((t) => [t.code, t]));
        const topById = new Map(allTopics.map((t) => [t.id, t]));

        // Dynamic Today's Plan from DAY_PLANS[currentDay - 1]
        const plan = DAY_PLANS[(currentDay - 1) % DAY_PLANS.length];
        todayTopics = plan.topicCodes
          .map((code) => topByCode.get(code))
          .filter((t): t is Topic => Boolean(t))
          .map((t) => {
            const sub = subMap.get(t.subject_id);
            return {
              code: t.code,
              icon: sub?.icon ?? '📘',
              color: sub?.color ?? '#8B5CF6',
              title: t.name_en,
              duration: `${Math.round(Number(t.est_hours) * 15)} min`,
              xp: plan.isSprint ? 35 : 25,
            };
          });

        // Dynamic Weakest Topics from user's MCQ attempts (or unstudied high-priority topics)
        const statsByTopic = new Map<string, { total: number; correct: number }>();
        for (const row of attemptsRes.data ?? []) {
          const mcqData = row.mcq as unknown as { topic_id: string | null } | null;
          const tid = mcqData?.topic_id;
          if (!tid) continue;
          const cur = statsByTopic.get(tid) ?? { total: 0, correct: 0 };
          cur.total += 1;
          if (row.is_correct) cur.correct += 1;
          statsByTopic.set(tid, cur);
        }

        if (statsByTopic.size > 0) {
          weakestTopics = [...statsByTopic.entries()]
            .map(([tid, st]) => {
              const t = topById.get(tid);
              return {
                id: tid,
                name: t?.name_en ?? 'Topic',
                mastery: Math.round((st.correct / st.total) * 100),
                subjectId: t?.subject_id ?? '',
              };
            })
            .sort((a, b) => a.mastery - b.mastery)
            .slice(0, 3);
        } else {
          const studiedSet = new Set((progRes.data ?? []).map((p) => p.topic_id));
          weakestTopics = allTopics
            .filter((t) => !studiedSet.has(t.id) && t.priority === 'very_high')
            .slice(0, 3)
            .map((t) => ({
              id: t.id,
              name: t.name_en,
              mastery: 0,
              subjectId: t.subject_id,
            }));
        }
      }
    }
  } catch {
    // Fallback when Supabase env vars are missing
  }

  if (!isAuthenticated) {
    redirect('/welcome');
  }

  const daysLeft = daysUntilExam(profile.exam_date);
  const continueHref = lastNote ? `/notes/${lastNote.id}` : `/learn/${currentDay}`;
  const continueLabel = lastNote
    ? `Continue Note: ${lastNote.title}`
    : `Continue Day ${currentDay}: ${DAY_PLANS[currentDay - 1]?.title ?? 'Daily Quest'}`;

  return (
    <div className="space-y-5">
      {/* 1. Vibrant Hero Greeting + Streak & XP Card */}
      <Card className="relative overflow-hidden border-[var(--color-accent)]/30 bg-gradient-to-br from-[var(--color-accent)]/15 via-[var(--color-surface)] to-[var(--color-accent-secondary)]/15 shadow-[var(--shadow-raised)]">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[var(--color-accent)]/20 blur-2xl" />
        <CardContent className="relative p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-accent)]">
                <Sparkles className="h-3 w-3" />
                <span>{daysLeft} days to Prelims 2027</span>
              </div>
              <h2 className="font-display text-lg font-extrabold tracking-tight truncate">
                Welcome back, <span className="font-luxury italic text-xl text-[var(--color-accent)]">{profile.name}</span>
              </h2>
            </div>
            <Image
              src="/images/empty-owl.svg"
              alt="Panditji"
              width={56}
              height={48}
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
                  <Calendar className="h-3 w-3" /> +2 freezes every 15 days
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

          {/* Continue Where You Left Off — Top Quick-Access Button */}
          <Link href={continueHref} className="block pt-0.5">
            <Button className="w-full justify-between" size="sm">
              <span className="flex items-center gap-2 truncate">
                <PlayCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">{continueLabel}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* 2. Duolingo-Style 90-Day Level Path */}
      <DashboardPathClient initialStreak={profile.streak} />

      {/* 3. Dynamic Today's Plan */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
            Today&apos;s Plan (Day {currentDay})
          </h2>
          <Link href="/syllabus" className="text-xs text-[var(--color-glow)] hover:underline">
            Syllabus →
          </Link>
        </div>
        <div className="space-y-2">
          {todayTopics.map((item) => (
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
                <Link href={`/learn/${currentDay}`}>
                  <Button size="sm">Start</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Daily Quests */}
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
                  <p className="text-sm font-semibold">Complete Day {currentDay} Study Loop</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">+25 XP · +15 Mastery Bonus</p>
                </div>
              </div>
              <Link href={`/learn/${currentDay}`}>
                <Button size="sm" variant="secondary">Go</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </section>

      {/* 5. Dynamic Weakest Topics */}
      <section className="space-y-2.5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
          Weakest Topics
        </h2>
        <div className="space-y-2">
          {weakestTopics.map((topic) => (
            <Card key={topic.id}>
              <CardContent className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{topic.name}</p>
                  <p className="text-xs text-[var(--color-warning)]">
                    Accuracy / Mastery: {topic.mastery}%
                  </p>
                </div>
                <Link href={`/mcqs?subjectId=${topic.subjectId || 'all'}`}>
                  <Button size="sm" variant="outline">Practice</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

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
                name={row.name || `Aspirant ${row.user_id.slice(0, 4)}`}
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

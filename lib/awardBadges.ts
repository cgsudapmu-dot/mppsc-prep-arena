import { createClient } from '@/lib/supabase/client';
import { checkBadge, type UserStatsForBadges } from '@/lib/badges';
import type { Badge } from '@/types';

export async function checkAndAwardBadges(userId: string): Promise<Badge[]> {
  const supabase = createClient();

  const [
    profileRes,
    notesRes,
    quizzesRes,
    mocksRes,
    photosRes,
    mcqsRes,
    threadsRes,
    dailyQuestsRes,
    srsRes,
    lbRes,
    badgesRes,
    earnedRes,
  ] = await Promise.all([
    supabase.from('profiles').select('xp, level, streak').eq('id', userId).maybeSingle(),
    supabase.from('notes').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('quizzes').select('score, max_score, ended_at').eq('user_id', userId),
    supabase.from('mocks').select('score, ended_at').eq('user_id', userId),
    supabase.from('photos').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('mcq_attempts').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('chat_threads').select('id').eq('user_id', userId),
    supabase
      .from('daily_quests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('completed', true),
    supabase
      .from('srs_queue')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gt('repetitions', 0),
    supabase
      .from('leaderboard_weekly')
      .select('rank')
      .eq('user_id', userId)
      .order('rank', { ascending: true })
      .limit(1),
    supabase.from('badges').select('*'),
    supabase.from('user_badges').select('badge_id').eq('user_id', userId),
  ]);

  let aiMessagesCount = 0;
  const threadIds = (threadsRes.data ?? []).map((t) => t.id);
  if (threadIds.length > 0) {
    const { count } = await supabase
      .from('chat_messages')
      .select('id', { count: 'exact', head: true })
      .in('thread_id', threadIds)
      .eq('role', 'user');
    aiMessagesCount = count ?? 0;
  }

  const completedQuizzes = (quizzesRes.data ?? []).filter((q) => q.ended_at !== null);
  const bestQuizAccuracy = completedQuizzes.reduce((best, q) => {
    const max = Number(q.max_score || 0);
    const score = Number(q.score || 0);
    if (max <= 0) return best;
    return Math.max(best, Math.round((score / max) * 100));
  }, 0);

  const completedMocks = (mocksRes.data ?? []).filter((m) => m.ended_at !== null);
  const bestMockScore = completedMocks.reduce(
    (best, m) => Math.max(best, Number(m.score || 0)),
    0
  );

  const stats: UserStatsForBadges = {
    xp: profileRes.data?.xp ?? 0,
    level: profileRes.data?.level ?? 1,
    streak: profileRes.data?.streak ?? 0,
    notes_count: notesRes.count ?? 0,
    quizzes_completed: completedQuizzes.length,
    mocks_completed: completedMocks.length,
    photos_uploaded: photosRes.count ?? 0,
    mcqs_attempted: mcqsRes.count ?? 0,
    best_quiz_accuracy: bestQuizAccuracy,
    best_mock_score: bestMockScore,
    ai_messages: aiMessagesCount,
    daily_quests_completed: dailyQuestsRes.count ?? 0,
    weekly_quests_completed: 0,
    srs_reviewed: srsRes.count ?? 0,
    best_leaderboard_rank: lbRes.data?.[0]?.rank ?? null,
  };

  const allBadges = (badgesRes.data ?? []) as Badge[];
  const alreadyEarned = new Set((earnedRes.data ?? []).map((r) => r.badge_id));
  const newlyUnlocked: Badge[] = [];

  for (const badge of allBadges) {
    if (alreadyEarned.has(badge.id)) continue;
    const { unlocked } = checkBadge(stats, badge);
    if (unlocked) {
      newlyUnlocked.push(badge);
    }
  }

  if (newlyUnlocked.length > 0) {
    await supabase.from('user_badges').upsert(
      newlyUnlocked.map((b) => ({
        user_id: userId,
        badge_id: b.id,
      })),
      { onConflict: 'user_id,badge_id', ignoreDuplicates: true }
    );
  }

  return newlyUnlocked;
}

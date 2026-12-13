import type { Badge } from '@/types';

export interface UserStatsForBadges {
  xp: number;
  level: number;
  streak: number;
  notes_count: number;
  quizzes_completed: number;
  mocks_completed: number;
  photos_uploaded: number;
  mcqs_attempted: number;
  best_quiz_accuracy: number;
  best_mock_score: number;
  ai_messages: number;
  daily_quests_completed: number;
  weekly_quests_completed: number;
  srs_reviewed: number;
  best_leaderboard_rank: number | null;
}

export function checkBadge(
  stats: UserStatsForBadges,
  badge: Badge
): { unlocked: boolean; progress: number; target: number } {
  const cond = badge.condition_json as Record<string, unknown>;
  const type = String(cond.type || '');
  const min = Number(cond.min ?? 1);
  const max = Number(cond.max ?? 1);

  let current = 0;
  switch (type) {
    case 'notes_count':
      current = stats.notes_count;
      break;
    case 'quizzes_completed':
      current = stats.quizzes_completed;
      break;
    case 'mocks_completed':
      current = stats.mocks_completed;
      break;
    case 'photos_uploaded':
      current = stats.photos_uploaded;
      break;
    case 'streak':
      current = stats.streak;
      break;
    case 'level':
      current = stats.level;
      break;
    case 'mcqs_attempted':
      current = stats.mcqs_attempted;
      break;
    case 'quiz_accuracy':
      current = stats.best_quiz_accuracy;
      break;
    case 'mock_score':
      current = stats.best_mock_score;
      break;
    case 'ai_messages':
      current = stats.ai_messages;
      break;
    case 'daily_quests_completed':
      current = stats.daily_quests_completed;
      break;
    case 'weekly_quests_completed':
      current = stats.weekly_quests_completed;
      break;
    case 'srs_reviewed':
      current = stats.srs_reviewed;
      break;
    case 'leaderboard_rank':
      if (stats.best_leaderboard_rank !== null && stats.best_leaderboard_rank <= max) {
        return { unlocked: true, progress: 1, target: 1 };
      }
      return { unlocked: false, progress: 0, target: 1 };
    default:
      return { unlocked: false, progress: 0, target: min };
  }

  return {
    unlocked: current >= min,
    progress: Math.min(current, min),
    target: min,
  };
}

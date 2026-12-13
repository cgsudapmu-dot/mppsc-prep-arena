import type { DailyQuest } from '@/types';

export interface QuestMetricsSnapshot {
  mcqs_attempted_today: number;
  topics_studied_today: number;
  quizzes_completed_today: number;
  notes_created_today: number;
  photos_uploaded_today: number;
  study_minutes_today: number;
  mcqs_from_weakest_subject: number;
  ai_messages_today: number;
  quiz_accuracy_today: number;
  srs_reviewed_today: number;
  mp_ca_read_today: number;
  topics_revised_today: number;
  [key: string]: number;
}

export function resolveQuestProgress(
  dailyQuest: DailyQuest,
  metrics: Partial<QuestMetricsSnapshot>
): { progress: number; completed: boolean } {
  const metricKey = dailyQuest.quest?.metric;
  const target = dailyQuest.quest?.target ?? 1;
  if (!metricKey) {
    return { progress: dailyQuest.progress, completed: dailyQuest.completed };
  }
  const value = metrics[metricKey] ?? dailyQuest.progress;
  const progress = Math.min(target, value);
  return {
    progress,
    completed: progress >= target,
  };
}

export interface TopicMasteryInputs {
  quizAccuracyPct: number; // 0..100
  studiedMinutes: number;
  estimatedHours: number;
  noteCount: number;
}

/**
 * Computes topic mastery score (0..100):
 * 0.5 * avg quiz accuracy + 0.3 * study time ratio + 0.2 * note count score
 */
export function computeTopicMastery({
  quizAccuracyPct,
  studiedMinutes,
  estimatedHours,
  noteCount,
}: TopicMasteryInputs): number {
  const estMinutes = Math.max(1, estimatedHours * 60);
  const timeRatio = Math.min(100, (studiedMinutes / estMinutes) * 100);
  const noteScore = Math.min(100, noteCount * 50);
  const score = 0.5 * quizAccuracyPct + 0.3 * timeRatio + 0.2 * noteScore;
  return Math.round(score * 10) / 10;
}

export function computeSubjectMastery(
  topics: Array<{ mastery: number; estHours: number }>
): number {
  if (topics.length === 0) return 0;
  const totalWeight = topics.reduce((sum, t) => sum + Math.max(0.5, t.estHours), 0);
  const weightedSum = topics.reduce(
    (sum, t) => sum + t.mastery * Math.max(0.5, t.estHours),
    0
  );
  return Math.round((weightedSum / totalWeight) * 10) / 10;
}

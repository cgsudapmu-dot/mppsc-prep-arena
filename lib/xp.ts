export const XP_RULES = {
  TOPIC_STUDIED: 10,
  MCQ_CORRECT: 5,
  MCQ_WRONG: 1,
  QUIZ_COMPLETE: 30,
  MOCK_COMPLETE: 100,
  NOTE_CREATED: 15,
  PHOTO_UPLOADED: 10,
  AI_QUESTION: 2,
  DAILY_QUEST_COMPLETE: 20,
  WEEKLY_QUEST_COMPLETE: 75,
  BADGE_UNLOCKED: 25,
  SRS_REVIEW: 3,
} as const;

export type XPReason = keyof typeof XP_RULES;

export function levelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}

export function xpForLevel(level: number): number {
  return Math.pow(Math.max(1, level) - 1, 2) * 100;
}

export function nextLevelXp(xp: number): {
  level: number;
  current: number;
  next: number;
  pct: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
} {
  const level = levelFromXp(xp);
  const currentFloor = xpForLevel(level);
  const nextFloor = xpForLevel(level + 1);
  const xpIntoLevel = Math.max(0, xp - currentFloor);
  const xpNeededForNext = Math.max(1, nextFloor - currentFloor);
  const pct = Math.min(100, Math.round((xpIntoLevel / xpNeededForNext) * 100));

  return {
    level,
    current: xp,
    next: nextFloor,
    pct,
    xpIntoLevel,
    xpNeededForNext,
  };
}

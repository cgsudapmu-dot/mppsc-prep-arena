export interface SM2State {
  ease: number;
  interval: number;
  repetitions: number;
  due_date: string;
}

/**
 * SM-2 spaced repetition algorithm.
 * quality: 0-5 (0-2 = fail/reset, 3 = hard, 4 = good, 5 = easy)
 */
export function reviewCard(card: Pick<SM2State, 'ease' | 'interval' | 'repetitions'>, quality: number): SM2State {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let { ease, interval, repetitions } = card;

  if (q < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * ease);
    }
    repetitions += 1;
  }

  ease = ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (ease < 1.3) ease = 1.3;

  const due = new Date();
  due.setDate(due.getDate() + interval);
  const due_date = due.toISOString().split('T')[0];

  return {
    ease: Number(ease.toFixed(2)),
    interval,
    repetitions,
    due_date,
  };
}

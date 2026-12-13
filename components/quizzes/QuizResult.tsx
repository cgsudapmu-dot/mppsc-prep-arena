'use client';

import { MCQResult } from '@/components/mcqs/MCQResult';

export function QuizResult({
  total,
  correct,
  wrong,
  onBack,
}: {
  total: number;
  correct: number;
  wrong: number;
  onBack?: () => void;
}) {
  return <MCQResult total={total} correct={correct} wrong={wrong} onBack={onBack} />;
}

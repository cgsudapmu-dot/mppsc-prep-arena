'use client';

import { QuizCard } from '@/components/quizzes/QuizCard';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';

export default function QuizzesPage() {
  const { lang } = useUIStore();

  const quizzes = [
    {
      id: 'daily',
      title: t('dailyQuiz', lang),
      description: '10 mixed MPPSC Prelims questions',
      questionCount: 10,
      durationMin: 8,
      xpReward: 30,
    },
    {
      id: 'weekly',
      title: t('weeklyQuiz', lang),
      description: '30-question Sunday cumulative challenge',
      questionCount: 30,
      durationMin: 25,
      xpReward: 75,
    },
    {
      id: 'topic',
      title: t('topicQuizzes', lang),
      description: '10-question focused topic check',
      questionCount: 10,
      durationMin: 10,
      xpReward: 30,
    },
    {
      id: 'boss',
      title: t('bossBattles', lang),
      description: '50-question end-of-unit boss battle',
      questionCount: 50,
      durationMin: 50,
      xpReward: 120,
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-bold">{t('quizzesTitle', lang)}</h2>
      <div className="space-y-3">
        {quizzes.map((q) => (
          <QuizCard key={q.id} {...q} />
        ))}
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function QuizCard({
  id,
  title,
  description,
  questionCount,
  durationMin,
  xpReward,
}: {
  id: string;
  title: string;
  description: string;
  questionCount: number;
  durationMin: number;
  xpReward: number;
}) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-[var(--color-reward-gold)] shrink-0" />
            <h3 className="font-display text-sm font-bold truncate">{title}</h3>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)]">{description}</p>
          <div className="flex items-center gap-2 pt-1">
            <Badge variant="secondary">{questionCount} Q</Badge>
            <Badge variant="secondary">{durationMin} min</Badge>
            <Badge variant="default">+{xpReward} XP</Badge>
          </div>
        </div>
        <Link href={`/quizzes/${id}`}>
          <Button size="sm">Start</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

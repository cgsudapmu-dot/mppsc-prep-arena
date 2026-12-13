'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';

export function MockAnalysis({
  breakdown,
}: {
  breakdown: Record<
    string,
    { correct: number; wrong: number; unattempted: number; score: number }
  >;
}) {
  const { lang } = useUIStore();
  const data = Object.entries(breakdown).map(([subject, stats]) => ({
    subject,
    score: stats.score,
    correct: stats.correct,
    wrong: stats.wrong,
  }));

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('subjectBreakdown', lang)}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="subject" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#141B2E',
                  borderColor: '#2A3550',
                  borderRadius: '10px',
                }}
              />
              <Bar dataKey="score" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

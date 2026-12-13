'use client';

import Link from 'next/link';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { ActivityCalendar } from 'react-activity-calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';

const radarData = [
  { subject: 'MP Hist', mastery: 68 },
  { subject: 'Ind Hist', mastery: 54 },
  { subject: 'MP Geo', mastery: 72 },
  { subject: 'World Geo', mastery: 45 },
  { subject: 'MP Polity', mastery: 61 },
  { subject: 'Ind Polity', mastery: 78 },
  { subject: 'Sci & Tech', mastery: 52 },
  { subject: 'CA', mastery: 49 },
  { subject: 'ICT', mastery: 66 },
  { subject: 'Bodies', mastery: 58 },
  { subject: 'Aptitude', mastery: 70 },
  { subject: 'Hindi', mastery: 82 },
];

const xpTrendData = [
  { day: 'D1', xp: 120 },
  { day: 'D5', xp: 340 },
  { day: 'D10', xp: 580 },
  { day: 'D15', xp: 810 },
  { day: 'D20', xp: 1050 },
  { day: 'D25', xp: 1280 },
];

const activityData = [
  { date: '2026-11-15', count: 3, level: 2 },
  { date: '2026-11-22', count: 5, level: 3 },
  { date: '2026-12-01', count: 2, level: 1 },
  { date: '2026-12-08', count: 7, level: 4 },
  { date: '2026-12-13', count: 4, level: 2 },
];

export default function ProgressPage() {
  const { lang } = useUIStore();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">{t('progressTitle', lang)}</h2>
        <Link href="/progress/errors">
          <Button size="sm" variant="secondary">
            {t('errorNotebook', lang)}
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('studyHeatmap', lang)}</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <ActivityCalendar
            data={activityData}
            colorScheme="dark"
            theme={{
              dark: ['#1E2740', '#4C1D95', '#6D28D9', '#8B5CF6', '#A78BFA'],
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('subjectMasteryRadar', lang)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#2A3550" />
                <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={10} />
                <Radar
                  dataKey="mastery"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.35}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('xpTrend', lang)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={xpTrendData}>
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141B2E',
                    borderColor: '#2A3550',
                    borderRadius: '10px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="xp"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  dot={{ fill: '#8B5CF6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

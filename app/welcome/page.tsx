'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  ClipboardCheck,
  FileText,
  Flame,
  Globe,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { daysUntilExam } from '@/lib/utils';

export default function WelcomePage() {
  const daysLeft = daysUntilExam('2027-05-02');

  const features = [
    {
      icon: Flame,
      title: 'Gamified Streaks & XP',
      desc: 'Daily quests, streak freezes, 42 badges, and live leaderboard.',
    },
    {
      icon: Bot,
      title: 'Panditji AI Tutor',
      desc: 'Streaming bilingual (EN + HI) mentor with web search & vision.',
    },
    {
      icon: ClipboardCheck,
      title: '100-Q Full Mocks',
      desc: 'MPPSC 3R − 1W negative marking with subject-wise charts.',
    },
    {
      icon: FileText,
      title: 'Smart Notes & OCR',
      desc: 'BlockNote rich editor, photo upload, and 1-click AI MCQs.',
    },
    {
      icon: RotateCcw,
      title: 'SM-2 Error Notebook',
      desc: 'Wrong answers auto-queue for spaced repetition review.',
    },
    {
      icon: Globe,
      title: 'Bilingual EN + HI',
      desc: 'Switch seamlessly between English and हिन्दी anytime.',
    },
  ];

  const stats = [
    { label: 'Subjects', value: '12' },
    { label: 'Topics', value: '71+' },
    { label: 'Days Left', value: String(daysLeft) },
    { label: 'Badges', value: '42' },
  ];

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      {/* Animated floating gradient orbs */}
      <motion.div
        animate={{ x: [0, 30, -20, 0], y: [0, -25, 15, 0], scale: [1, 1.08, 0.96, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[var(--color-accent)]/25 blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -30, 20, 0], y: [0, 25, -15, 0], scale: [1, 0.95, 1.1, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[var(--color-accent-secondary)]/25 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-2xl space-y-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center space-y-3"
        >
          <BrandLogo size={56} />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10 px-3.5 py-1 text-xs font-semibold text-[var(--color-accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>MPPSC State Service Prelims · 2 May 2027</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
            MPPSC Prep Arena
          </h1>
          <p className="font-luxury italic text-xl text-[var(--color-accent)]">
            MPPSC प्रेप एरीना · Crafted for Shruti
          </p>
          <p className="max-w-lg text-sm text-[var(--color-text-secondary)]">
            A gamified, AI-powered study companion built to turn daily consistency into Prelims 2027 mastery.
          </p>
        </motion.div>

        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex justify-center items-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            className="absolute h-40 w-40 rounded-full border border-dashed border-[var(--color-accent)]/35"
          />
          <Image
            src="/images/orb.svg"
            alt="MPPSC Prep Arena Orb"
            width={144}
            height={144}
            priority
          />
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/login" className="flex-1">
            <Button className="w-full" size="lg">
              Get Started / शुरू करें
            </Button>
          </Link>
          <Link href="/" className="flex-1">
            <Button variant="secondary" className="w-full" size="lg">
              Open Dashboard
            </Button>
          </Link>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-4 gap-2.5">
          {stats.map((s) => (
            <Card key={s.label} className="bg-[var(--color-surface)]/80 backdrop-blur-sm">
              <CardContent className="p-3 text-center">
                <p className="font-display text-xl font-extrabold text-[var(--color-accent)]">
                  {s.value}
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)]">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 6-Card Feature Grid */}
        <div className="grid gap-3 text-left sm:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Card
                key={f.title}
                className="bg-[var(--color-surface)]/85 backdrop-blur-sm transition-transform hover:-translate-y-0.5 hover:border-[var(--color-accent)]"
              >
                <CardContent className="p-4 space-y-1.5">
                  <Icon className="h-5 w-5 text-[var(--color-accent)]" />
                  <p className="font-display text-xs font-bold">{f.title}</p>
                  <p className="text-[11px] text-[var(--color-text-secondary)] leading-snug">
                    {f.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Exam Coverage */}
        <Card className="bg-[var(--color-surface)]/80 backdrop-blur-sm text-left">
          <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-[var(--color-accent)] shrink-0" />
              <div>
                <p className="font-display text-sm font-bold">Complete Prelims Syllabus</p>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Paper I (10 Units: MP History, Geo, Polity, Sci &amp; CA) + Paper II (CSAT &amp; Hindi)
                </p>
              </div>
            </div>
            <Trophy className="h-5 w-5 text-[var(--color-reward-gold)] shrink-0 hidden sm:block" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

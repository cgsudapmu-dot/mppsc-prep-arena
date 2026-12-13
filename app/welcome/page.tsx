import Link from 'next/link';
import Image from 'next/image';
import { Bot, ClipboardCheck, Flame, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BrandLogo } from '@/components/shared/BrandLogo';

export default function WelcomePage() {
  const features = [
    {
      icon: Flame,
      title: 'Gamified Streaks & XP',
      desc: 'Daily quests, badges, and friendly leaderboard competition.',
    },
    {
      icon: Bot,
      title: 'Panditji AI Tutor',
      desc: 'Instant bilingual (EN + HI) explanations & MCQ generation.',
    },
    {
      icon: ClipboardCheck,
      title: '100-Q Full Mocks',
      desc: 'MPPSC 3R − 1W scoring with subject-wise analytics.',
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-lg space-y-8 text-center">
        <div className="flex flex-col items-center space-y-3">
          <BrandLogo size={52} />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--color-accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Target: 2 May 2027</span>
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">
            MPPSC Prep Arena
          </h1>
          <p className="font-luxury italic text-lg text-[var(--color-accent)]">
            MPPSC प्रेप एरीना · Crafted for Shruti
          </p>
          <p className="max-w-md text-sm text-[var(--color-text-secondary)]">
            Gamified AI Study Companion for MPPSC State Service Prelims 2027
          </p>
        </div>

        <div className="flex justify-center">
          <Image
            src="/images/empty-owl.svg"
            alt="Panditji Owl"
            width={130}
            height={114}
            priority
          />
        </div>

        <div className="grid gap-3 text-left sm:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} className="bg-[var(--color-surface)]/85 backdrop-blur-sm">
                <CardContent className="p-3.5 space-y-1.5">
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
      </div>
    </div>
  );
}

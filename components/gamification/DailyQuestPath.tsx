'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { BookOpen, Check, Crown, Lock, RotateCcw, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LevelNode {
  day: number;
  title: string;
  subtitle: string;
  status: 'completed' | 'current' | 'locked';
  mastered?: boolean;
}

export function DailyQuestPath({
  currentDay = 1,
  completedDays = [],
  masteredDays = [],
}: {
  currentDay?: number;
  completedDays?: number[];
  masteredDays?: number[];
}) {
  const completedSet = new Set(completedDays);
  const masteredSet = new Set(masteredDays);

  const dayTopics = [
    { title: 'MP Dynasties & Heritage', subtitle: 'Unit 1 · History of MP' },
    { title: 'MP Rivers, Forests & Wildlife', subtitle: 'Unit 3 · Geography of MP' },
    { title: 'Fundamental Rights & DPSP', subtitle: 'Unit 6 · Indian Polity' },
    { title: 'MP Panchayati Raj & Polity', subtitle: 'Unit 5 · MP Polity' },
    { title: 'Freedom Struggle in MP', subtitle: 'Unit 1 & 2 · History' },
    { title: 'Parliament & Union Executive', subtitle: 'Unit 6 · Polity' },
    { title: 'Minerals, Irrigation & Energy', subtitle: 'Unit 3 · MP Geography' },
    { title: 'Tribes, Dialects & Folk Culture', subtitle: 'Unit 1 · MP Culture' },
    { title: 'Science, Space & Environment', subtitle: 'Unit 7 · Sci & Tech' },
    { title: 'Constitutional & Statutory Bodies', subtitle: 'Unit 10 · Bodies' },
    { title: 'ICT, AI & Cyber Security', subtitle: 'Unit 9 · ICT' },
    { title: 'MP Economy & Welfare Schemes', subtitle: 'Unit 5 · Economy' },
    { title: 'CSAT Reasoning & Numeracy', subtitle: 'Paper II · Aptitude' },
    { title: 'Unit 1–10 Boss Revision', subtitle: 'Mega Revision Quest' },
  ];

  const totalDays = dayTopics.length;
  const effectiveCurrent = Math.max(1, Math.min(totalDays, currentDay));

  const levels: LevelNode[] = dayTopics.map((item, idx) => {
    const day = idx + 1;
    let status: LevelNode['status'] = 'locked';
    if (completedSet.has(day) || day < effectiveCurrent) {
      status = 'completed';
    } else if (day === effectiveCurrent) {
      status = 'current';
    }
    return {
      day,
      title: item.title,
      subtitle: item.subtitle,
      status,
      mastered: masteredSet.has(day),
    };
  });

  // Winding S-curve offsets (in px) safe on 320px+ mobile screens
  const offsets = [0, -36, -52, -36, 0, 36, 52, 36];

  return (
    <div className="space-y-4">
      {/* Duolingo-style Unit Banner */}
      <div className="rounded-[var(--radius-card)] bg-gradient-to-r from-[#10B981] to-[#059669] p-4 text-white shadow-[var(--shadow-raised)] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest opacity-90">
            Unit 1 · Foundation Arena
          </p>
          <h3 className="font-display text-base font-extrabold truncate">
            MPPSC Prelims 2027 Daily Path
          </h3>
          <p className="text-xs opacity-90">
            Read → Add Notes → Topic MCQs (+3 / −1)
          </p>
        </div>
        <Link
          href={`/learn/${effectiveCurrent}`}
          className="shrink-0 flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 hover:bg-white/30 transition"
          aria-label="Open Today's Guide"
        >
          <BookOpen className="h-5 w-5" />
        </Link>
      </div>

      {/* Winding Level Path */}
      <div className="relative flex flex-col items-center py-6 space-y-6 overflow-hidden">
        {levels.map((node, idx) => {
          const offset = offsets[idx % offsets.length];
          const isCurrent = node.status === 'current';
          const isCompleted = node.status === 'completed';
          const isLocked = node.status === 'locked';

          const circleContent = (
            <div
              className={cn(
                'relative flex flex-col items-center group select-none'
              )}
              style={{ transform: `translateX(${offset}px)` }}
            >
              {/* Floating START speech bubble on present day */}
              {isCurrent && (
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="mb-2 rounded-xl border border-[#10B981]/40 bg-[var(--color-surface)] px-3 py-1 text-xs font-extrabold tracking-wider text-[#10B981] shadow-md"
                >
                  START · DAY {node.day}
                </motion.div>
              )}

              <div className="relative flex items-center justify-center">
                {isCurrent && (
                  <span className="absolute -inset-2.5 rounded-full border-4 border-[#10B981]/40 animate-ping" />
                )}

                {isCurrent && (
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -right-16 sm:-right-20 pointer-events-none"
                  >
                    <Image
                      src="/images/empty-owl.svg"
                      alt="Panditji"
                      width={54}
                      height={48}
                    />
                  </motion.div>
                )}

                <div
                  className={cn(
                    'flex items-center justify-center rounded-full border-b-4 transition-all',
                    isCurrent
                      ? 'h-20 w-20 bg-gradient-to-b from-[#22C55E] to-[#16A34A] border-[#15803D] text-white shadow-[0_0_24px_rgba(34,197,94,0.5)] scale-105'
                      : isCompleted
                      ? 'h-16 w-16 bg-gradient-to-b from-[#10B981] to-[#059669] border-[#047857] text-white shadow-md hover:scale-105'
                      : 'h-14 w-14 bg-[var(--color-surface-3)] border-[var(--color-border)] text-[var(--color-text-muted)] opacity-75'
                  )}
                >
                  {isCurrent ? (
                    <Star className="h-8 w-8 fill-white" />
                  ) : isCompleted ? (
                    node.mastered ? (
                      <Crown className="h-7 w-7 fill-[#FBBF24] text-[#FBBF24]" />
                    ) : (
                      <Check className="h-7 w-7 stroke-[3]" />
                    )
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>
              </div>

              <div className="mt-1.5 text-center max-w-[150px]">
                <p
                  className={cn(
                    'text-xs font-bold leading-tight',
                    isLocked
                      ? 'text-[var(--color-text-muted)]'
                      : 'text-[var(--color-text-primary)]'
                  )}
                >
                  Day {node.day}: {node.title}
                </p>
                {isCompleted && (
                  <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-semibold text-[#10B981]">
                    <RotateCcw className="h-2.5 w-2.5" /> Revise (+XP)
                  </span>
                )}
              </div>
            </div>
          );

          if (isLocked) {
            return (
              <div key={node.day} className="cursor-not-allowed" title="Complete today's level first">
                {circleContent}
              </div>
            );
          }

          return (
            <Link key={node.day} href={`/learn/${node.day}`} className="cursor-pointer">
              {circleContent}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

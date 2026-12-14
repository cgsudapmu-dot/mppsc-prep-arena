'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { AlertCircle, BookOpen, Check, Crown, Lock, RotateCcw, Star, Swords } from 'lucide-react';
import { DAY_PLANS } from '@/lib/studyPlan';
import { cn } from '@/lib/utils';

export function DailyQuestPath({
  currentDay = 1,
  completedTopicCodes = [],
  masteredDays = [],
}: {
  currentDay?: number;
  completedTopicCodes?: string[];
  masteredDays?: number[];
}) {
  const doneCodeSet = new Set(completedTopicCodes);
  const masteredSet = new Set(masteredDays);

  const totalDays = DAY_PLANS.length; // 90 days
  const effectiveCurrent = Math.max(1, Math.min(totalDays, currentDay));
  const offsets = [0, -34, -48, -34, 0, 34, 48, 34];

  const phases: Array<{
    phase: 1 | 2 | 3;
    label: string;
    title: string;
    desc: string;
    gradient: string;
  }> = [
    {
      phase: 1,
      label: 'Phase 1 · Days 1–35',
      title: 'Foundation & MP Core',
      desc: '3 Units/Day · Read → Notes → MCQs (+3 / −1)',
      gradient: 'from-[#10B981] to-[#059669]',
    },
    {
      phase: 2,
      label: 'Phase 2 · Days 36–70',
      title: 'Complete Syllabus & Mastery',
      desc: 'Geo, Science, Bodies, ICT, CA & CSAT',
      gradient: 'from-[#7C3AED] to-[#6D28D9]',
    },
    {
      phase: 3,
      label: 'Final 20 Days · Days 71–90',
      title: 'MCQ Sprint & Weak-Topic Revision',
      desc: 'High-Yield Drills, Full Mocks & SRS',
      gradient: 'from-[#F97316] to-[#EA580C]',
    },
  ];

  return (
    <div className="space-y-6">
      {phases.map((p) => {
        const phaseDays = DAY_PLANS.filter((d) => d.phase === p.phase);

        return (
          <div key={p.phase} className="space-y-4">
            {/* Inline Duolingo-style Unit Banner inside the scroll */}
            <div
              className={cn(
                'rounded-[var(--radius-card)] bg-gradient-to-r p-3.5 text-white shadow-[var(--shadow-raised)] flex items-center justify-between gap-3',
                p.gradient
              )}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-90">
                  {p.label}
                </p>
                <h3 className="font-display text-sm sm:text-base font-extrabold truncate">
                  {p.title}
                </h3>
                <p className="text-[11px] opacity-90 truncate">{p.desc}</p>
              </div>
              <Link
                href={`/learn/${effectiveCurrent}`}
                className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 hover:bg-white/30 transition"
                aria-label="Open Today's Guide"
              >
                <BookOpen className="h-5 w-5" />
              </Link>
            </div>

            {/* Winding Level Path */}
            <div className="relative flex flex-col items-center py-4 space-y-5 overflow-hidden">
              {phaseDays.map((node, idx) => {
                const totalUnits = node.topicCodes.length;
                const doneUnits = node.topicCodes.filter((c) => doneCodeSet.has(c)).length;

                const isFuture = node.day > effectiveCurrent;
                const isCurrent = node.day === effectiveCurrent && doneUnits < totalUnits;
                const isAllDone = doneUnits >= totalUnits && totalUnits > 0;
                const isPartial = !isFuture && doneUnits > 0 && doneUnits < totalUnits;
                const isMissed = node.day < effectiveCurrent && doneUnits === 0;
                const isMastered = masteredSet.has(node.day);
                const offset = offsets[idx % offsets.length];

                const circleContent = (
                  <div
                    className="relative flex flex-col items-center group select-none"
                    style={{ transform: `translateX(${offset}px)` }}
                  >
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
                            width={52}
                            height={46}
                          />
                        </motion.div>
                      )}

                      <div
                        className={cn(
                          'flex items-center justify-center rounded-full border-b-4 transition-all',
                          isCurrent
                            ? 'h-20 w-20 bg-gradient-to-b from-[#22C55E] to-[#16A34A] border-[#15803D] text-white shadow-[0_0_24px_rgba(34,197,94,0.5)] scale-105'
                            : isAllDone
                            ? 'h-16 w-16 bg-gradient-to-b from-[#10B981] to-[#059669] border-[#047857] text-white shadow-md hover:scale-105'
                            : isPartial
                            ? 'h-16 w-16 bg-gradient-to-b from-[#F59E0B] to-[#D97706] border-[#B45309] text-white shadow-md hover:scale-105'
                            : isMissed
                            ? 'h-16 w-16 bg-gradient-to-b from-[#EF4444] to-[#DC2626] border-[#B91C1C] text-white shadow-md hover:scale-105'
                            : 'h-14 w-14 bg-[var(--color-surface-3)] border-[var(--color-border)] text-[var(--color-text-muted)] opacity-75'
                        )}
                      >
                        {isCurrent ? (
                          node.isSprint ? (
                            <Swords className="h-8 w-8" />
                          ) : (
                            <Star className="h-8 w-8 fill-white" />
                          )
                        ) : isAllDone ? (
                          isMastered ? (
                            <Crown className="h-7 w-7 fill-[#FBBF24] text-[#FBBF24]" />
                          ) : (
                            <Check className="h-7 w-7 stroke-[3]" />
                          )
                        ) : isPartial ? (
                          <span className="font-display text-sm font-extrabold">
                            {doneUnits}/{totalUnits}
                          </span>
                        ) : isMissed ? (
                          <AlertCircle className="h-7 w-7" />
                        ) : (
                          <Lock className="h-5 w-5" />
                        )}
                      </div>
                    </div>

                    <div className="mt-1.5 text-center max-w-[165px]">
                      <p
                        className={cn(
                          'text-xs font-bold leading-tight',
                          isFuture
                            ? 'text-[var(--color-text-muted)]'
                            : 'text-[var(--color-text-primary)]'
                        )}
                      >
                        Day {node.day}: {node.title}
                      </p>
                      {isAllDone && (
                        <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-semibold text-[#10B981]">
                          <RotateCcw className="h-2.5 w-2.5" /> Complete · Revise
                        </span>
                      )}
                      {isPartial && (
                        <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#D97706]">
                          {doneUnits}/{totalUnits} Units · Finish
                        </span>
                      )}
                      {isMissed && (
                        <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#EF4444]/15 px-2 py-0.5 text-[10px] font-semibold text-[#EF4444]">
                          0/{totalUnits} Units · Start
                        </span>
                      )}
                    </div>
                  </div>
                );

                if (isFuture) {
                  return (
                    <div
                      key={node.day}
                      className="cursor-not-allowed"
                      title="Complete today's level first"
                    >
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
      })}
    </div>
  );
}

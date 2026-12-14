'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { AlertCircle, BookOpen, Check, Crown, Newspaper, Play, RotateCcw, Star, Swords } from 'lucide-react';
import { DAY_PLANS } from '@/lib/studyPlan';
import { CurrentAffairsModal } from '@/components/study/CurrentAffairsModal';
import { cn } from '@/lib/utils';

function getSubjectMeta(subtitle: string): { icon: string; color: string; code: string } {
  const s = subtitle.toLowerCase();
  if (s.includes('unit 1')) return { icon: '🏛️', color: '#DC2626', code: 'MP_HISTORY_CULTURE' };
  if (s.includes('unit 2')) return { icon: '📜', color: '#EA580C', code: 'INDIA_HISTORY' };
  if (s.includes('unit 3')) return { icon: '🗺️', color: '#16A34A', code: 'MP_GEOGRAPHY' };
  if (s.includes('unit 4')) return { icon: '🌍', color: '#0891B2', code: 'INDIA_WORLD_GEOGRAPHY' };
  if (s.includes('unit 5')) return { icon: '⚖️', color: '#7C3AED', code: 'MP_POLITY_ECONOMY' };
  if (s.includes('unit 6')) return { icon: '🏛️', color: '#9333EA', code: 'INDIA_POLITY_ECONOMY' };
  if (s.includes('unit 7')) return { icon: '🔬', color: '#0EA5E9', code: 'SCIENCE_TECH' };
  if (s.includes('unit 8')) return { icon: '📰', color: '#DB2777', code: 'CURRENT_AFFAIRS' };
  if (s.includes('unit 9')) return { icon: '💻', color: '#4F46E5', code: 'ICT' };
  if (s.includes('unit 10')) return { icon: '🏛️', color: '#9333EA', code: 'CONSTITUTIONAL_BODIES' };
  if (s.includes('paper ii')) return { icon: '🧮', color: '#0D9488', code: 'APTITUDE' };
  return { icon: '⚔️', color: '#F97316', code: 'MP_HISTORY_CULTURE' };
}

export function DailyQuestPath({
  currentDay = 1,
  completedTopicCodes = [],
  dayUnitsMap = {},
  masteredDays = [],
}: {
  currentDay?: number;
  completedTopicCodes?: string[];
  dayUnitsMap?: Record<number, string[]>;
  masteredDays?: number[];
}) {
  const currentDayRef = useRef<HTMLDivElement>(null);
  const [caModalOpen, setCaModalOpen] = useState(false);
  const doneCodeSet = new Set(completedTopicCodes);
  const masteredSet = new Set(masteredDays);

  const totalDays = DAY_PLANS.length; // 90 days
  const effectiveCurrent = Math.max(1, Math.min(totalDays, currentDay));
  const offsets = [0, -34, -48, -34, 0, 34, 48, 34];

  useEffect(() => {
    const timer = setTimeout(() => {
      currentDayRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 350);
    return () => clearTimeout(timer);
  }, [effectiveCurrent]);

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
      desc: 'All Days Unlocked · Study in Any Order',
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
        let lastSubjectCode = '';

        return (
          <div key={p.phase} className="space-y-4">
            {/* Sticky Phase Banner on Top while scrolling this phase */}
            <div
              className={cn(
                'sticky top-[100px] z-10 rounded-[var(--radius-card)] bg-gradient-to-r p-3.5 text-white shadow-[var(--shadow-raised)] flex items-center justify-between gap-3',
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

            {/* Winding Level Path with Subject Category Dividers */}
            <div className="relative flex flex-col items-center py-3 space-y-5 overflow-hidden">
              {phaseDays.map((node, idx) => {
                const subMeta = getSubjectMeta(node.subtitle);
                const showSubjectDivider = subMeta.code !== lastSubjectCode;
                lastSubjectCode = subMeta.code;

                const totalUnits = 3;
                const trackedUnits = dayUnitsMap[node.day]?.length ?? 0;
                const topicDone = node.topicCodes.every((c) => doneCodeSet.has(c));
                const doneUnits = topicDone ? 3 : Math.min(3, trackedUnits);

                const isFuture = node.day > effectiveCurrent;
                const isCurrent = node.day === effectiveCurrent && doneUnits < totalUnits;
                const isAllDone = doneUnits >= totalUnits && totalUnits > 0;
                const isPartial = doneUnits > 0 && doneUnits < totalUnits && !isCurrent;
                const isMissed = node.day < effectiveCurrent && doneUnits === 0;
                const isMastered = masteredSet.has(node.day);
                const offset = offsets[idx % offsets.length];

                return (
                  <div
                    key={node.day}
                    ref={isCurrent ? currentDayRef : undefined}
                    className="w-full flex flex-col items-center space-y-4"
                  >
                    {showSubjectDivider && (
                      <div className="w-full flex items-center justify-between gap-2 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-3.5 py-2 shadow-sm">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="h-6 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: subMeta.color }}
                          />
                          <span className="text-lg shrink-0">{subMeta.icon}</span>
                          <span className="font-display text-xs font-bold truncate">
                            {node.subtitle}
                          </span>
                        </div>
                        <Link
                          href={`/syllabus/${subMeta.code}`}
                          className="shrink-0 text-[11px] font-semibold text-[var(--color-accent)] hover:underline"
                        >
                          Subject →
                        </Link>
                      </div>
                    )}

                    <Link href={`/learn/${node.day}`} className="cursor-pointer">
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
                            TODAY · DAY {node.day}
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
                              className="absolute -left-16 sm:-left-20 pointer-events-none"
                            >
                              <Image
                                src="/images/empty-owl.svg"
                                alt="Panditji"
                                width={48}
                                height={42}
                              />
                            </motion.div>
                          )}

                          {isCurrent && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setCaModalOpen(true);
                              }}
                              className="absolute -right-24 sm:-right-28 flex items-center gap-1.5 rounded-full border border-[#DB2777]/40 bg-[var(--color-surface)] px-2.5 py-1.5 text-[11px] font-bold text-[#DB2777] shadow-md hover:scale-105 transition cursor-pointer"
                            >
                              <Newspaper className="h-3.5 w-3.5" />
                              <span>Daily CA</span>
                            </button>
                          )}

                          <div
                            className={cn(
                              'flex items-center justify-center rounded-full border-b-4 transition-all hover:scale-105',
                              isCurrent
                                ? 'h-20 w-20 bg-gradient-to-b from-[#22C55E] to-[#16A34A] border-[#15803D] text-white shadow-[0_0_24px_rgba(34,197,94,0.5)] scale-105'
                                : isAllDone
                                ? 'h-16 w-16 bg-gradient-to-b from-[#10B981] to-[#059669] border-[#047857] text-white shadow-md'
                                : isPartial
                                ? 'h-16 w-16 bg-gradient-to-b from-[#F59E0B] to-[#D97706] border-[#B45309] text-white shadow-md'
                                : isMissed
                                ? 'h-16 w-16 bg-gradient-to-b from-[#EF4444] to-[#DC2626] border-[#B91C1C] text-white shadow-md'
                                : 'h-14 w-14 bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] shadow-sm'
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
                              <Play className="h-5 w-5 fill-current" />
                            )}
                          </div>
                        </div>

                        <div className="mt-1.5 text-center max-w-[165px]">
                          <p
                            className={cn(
                              'text-xs font-bold leading-tight',
                              isFuture && !isAllDone && !isPartial
                                ? 'text-[var(--color-text-secondary)]'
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
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      <CurrentAffairsModal open={caModalOpen} onOpenChange={setCaModalOpen} />
    </div>
  );
}

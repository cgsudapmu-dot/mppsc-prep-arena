'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BadgeHex } from './BadgeHex';
import { ConfettiBurst } from './ConfettiBurst';
import { useUIStore } from '@/store/uiStore';

const GLITTER_BURSTS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const radius = 85 + (i % 3) * 35;
  return {
    id: i,
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    delay: (i % 4) * 0.08,
    color: i % 3 === 0 ? '#FBBF24' : i % 3 === 1 ? '#A78BFA' : '#FB7185',
  };
});

export function BadgeUnlockModal() {
  const { badgeQueue, shiftBadge, lang } = useUIStore();
  const active = badgeQueue[0] ?? null;

  return (
    <>
      <ConfettiBurst active={active !== null} />
      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-[105] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={shiftBadge}
            />
            <motion.div
              key={active.id}
              initial={{ scale: 0.7, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 12 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              className="relative z-10 w-full max-w-sm overflow-hidden rounded-[var(--radius-card)] border-2 border-[#FBBF24]/60 bg-gradient-to-b from-[var(--color-surface)] via-[var(--color-surface)] to-[#FBBF24]/10 p-6 text-center shadow-[0_0_50px_rgba(251,191,36,0.35)]"
            >
              {/* Bomb glitter sparkles */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {GLITTER_BURSTS.map((g) => (
                  <motion.span
                    key={g.id}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                    animate={{
                      x: g.x,
                      y: g.y,
                      scale: [0, 1.4, 0],
                      opacity: [1, 1, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      delay: g.delay,
                      repeat: Infinity,
                      repeatDelay: 1.2,
                    }}
                    className="absolute h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: g.color }}
                  />
                ))}
              </div>

              <div className="relative flex flex-col items-center space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24]/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FBBF24]">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'hi' ? 'गौरवशाली उपलब्धि!' : 'Proud Achievement Unlocked!'}
                  </span>
                  <Sparkles className="h-3.5 w-3.5" />
                </span>

                <motion.div
                  initial={{ rotate: -12, scale: 0.6 }}
                  animate={{ rotate: [0, -6, 6, 0], scale: 1 }}
                  transition={{ duration: 0.6 }}
                  className="py-2"
                >
                  <BadgeHex icon={active.icon} earned size="lg" />
                </motion.div>

                <h3 className="font-display text-xl font-extrabold text-[var(--color-text-primary)]">
                  {lang === 'hi' ? active.name_hi : active.name_en}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {lang === 'hi' ? active.description_hi : active.description_en}
                </p>

                {badgeQueue.length > 1 && (
                  <p className="text-[11px] font-semibold text-[var(--color-accent)]">
                    +{badgeQueue.length - 1} more achievement{badgeQueue.length > 2 ? 's' : ''} waiting!
                  </p>
                )}

                <Button
                  type="button"
                  className="mt-2 w-full bg-gradient-to-r from-[#F59E0B] to-[#EC4899] text-white font-bold shadow-lg hover:opacity-95"
                  onClick={shiftBadge}
                >
                  {badgeQueue.length > 1 ? 'Next Achievement ✨' : 'Awesome! Keep Going 🎉'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

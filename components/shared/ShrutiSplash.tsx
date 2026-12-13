'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const TAGLINES = [
  'Calm of Sanchi, flow of Narmada.',
  'Small quests today, big victory tomorrow.',
  'Every MCQ, a step toward the Collector’s chair.',
  'Revision is the real superpower.',
];

export function ShrutiSplash() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    const seen = sessionStorage.getItem('shruti_splash_seen');
    if (seen) return;

    setVisible(true);
    const interval = setInterval(() => {
      setLineIdx((i) => (i + 1) % TAGLINES.length);
    }, 1100);

    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem('shruti_splash_seen', '1');
    }, reduced ? 900 : 2300);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [reduced]);

  const dismiss = () => {
    setVisible(false);
    sessionStorage.setItem('shruti_splash_seen', '1');
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#070B1E] px-6 text-center cursor-pointer select-none"
        >
          <div className="relative flex items-center justify-center mb-6">
            {!reduced && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute h-44 w-44 rounded-full border border-dashed border-[#38BDF8]/35"
              />
            )}
            <Image
              src="/images/orb.svg"
              alt="MPPSC Prep Arena Orb"
              width={148}
              height={148}
              priority
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-2.5 max-w-xs"
          >
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#FBBF24]">
              MPPSC Prelims 2027
            </p>

            <h1 className="font-luxury italic text-6xl font-semibold tracking-wide bg-gradient-to-r from-[#F8FAFC] via-[#FBBF24] to-[#A78BFA] bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(167,139,250,0.4)]">
              Shruti
            </h1>

            <p className="min-h-[20px] text-xs text-[#94A3B8]">
              {TAGLINES[lineIdx]}
            </p>
          </motion.div>

          <div className="mt-8 w-48 space-y-2">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#FBBF24]"
              />
            </div>
            <p className="font-mono text-[10px] text-[#64748B]">
              Loading your syllabus...
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

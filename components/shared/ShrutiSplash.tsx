'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function ShrutiSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem('shruti_splash_seen');
    if (seen) return;

    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem('shruti_splash_seen', '1');
    }, 2300);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setVisible(false);
    sessionStorage.setItem('shruti_splash_seen', '1');
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B1020] px-6 text-center cursor-pointer select-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="space-y-3"
          >
            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.35em' }}
              animate={{ opacity: 0.85, letterSpacing: '0.25em' }}
              transition={{ duration: 0.9, delay: 0.15 }}
              className="text-[11px] uppercase text-[#FBBF24]"
            >
              MPPSC Prelims 2027
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="font-luxury italic text-6xl sm:text-7xl font-semibold tracking-wide bg-gradient-to-r from-[#F8FAFC] via-[#FBBF24] to-[#A78BFA] bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(167,139,250,0.35)]"
            >
              Shruti
            </motion.h1>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="mx-auto h-[1px] w-24 bg-gradient-to-r from-transparent via-[#FBBF24]/70 to-transparent"
            />

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ duration: 0.6, delay: 0.65 }}
              className="text-xs text-[#94A3B8]"
            >
              Your Arena Awaits 🦉
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

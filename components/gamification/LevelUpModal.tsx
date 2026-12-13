'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/store/uiStore';
import { Button } from '@/components/ui/button';
import { t } from '@/lib/i18n';

export function LevelUpModal() {
  const { levelUpModal, closeLevelUp, lang } = useUIStore();

  return (
    <AnimatePresence>
      {levelUpModal?.open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            className="w-full max-w-sm rounded-[var(--radius-card)] border border-[var(--color-accent)] bg-[var(--color-surface)] p-6 text-center shadow-[var(--shadow-glow)]"
          >
            <div className="mb-3 text-5xl">🦉✨</div>
            <p className="font-display text-xs font-bold uppercase tracking-widest text-[var(--color-reward-gold)]">
              {t('levelUp', lang)}
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold text-[var(--color-text-primary)]">
              {t('levelShort', lang)} {levelUpModal.level}
            </h2>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              {t('newLevelReached', lang)} {levelUpModal.level} ({levelUpModal.xp} XP)
            </p>
            <Button className="mt-6 w-full" onClick={closeLevelUp}>
              {t('continue', lang)}
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

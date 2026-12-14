'use client';

import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2;
  const dist = 90 + (i % 4) * 45;
  const colors = ['#FBBF24', '#EC4899', '#8B5CF6', '#10B981', '#06B6D4', '#F97316'];
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - 30,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 15),
    color: colors[i % colors.length],
    size: 6 + (i % 3) * 3,
  };
});

export function ConfettiBurst({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <AnimatePresence>
      {active && (
        <div className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center overflow-hidden">
          {PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                scale: [0, 1.3, 0.9],
                opacity: [1, 1, 0],
                rotate: p.rotate,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="absolute rounded-sm"
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
              }}
            />
          ))}
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.6, 1.2, 1], opacity: [0, 1, 0] }}
            transition={{ duration: 1.3 }}
            className="font-display text-3xl font-extrabold text-[#FBBF24] drop-shadow-lg"
          >
            🎉 HURRAY! ✨
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

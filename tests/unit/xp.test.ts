import { describe, it, expect } from 'vitest';
import { levelFromXp, xpForLevel, nextLevelXp } from '../../lib/xp';
import { reviewCard } from '../../lib/srs';

describe('XP and Level formulas', () => {
  it('computes levelFromXp accurately', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(99)).toBe(1);
    expect(levelFromXp(100)).toBe(2);
    expect(levelFromXp(400)).toBe(3);
  });

  it('computes xpForLevel accurately', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(xpForLevel(3)).toBe(400);
  });

  it('computes nextLevelXp progress percentage', () => {
    const info = nextLevelXp(250);
    expect(info.level).toBe(2);
    expect(info.pct).toBe(50);
  });
});

describe('SM-2 spaced repetition', () => {
  it('resets repetitions on failed recall', () => {
    const res = reviewCard({ ease: 2.5, interval: 6, repetitions: 2 }, 1);
    expect(res.repetitions).toBe(0);
    expect(res.interval).toBe(1);
  });

  it('increases interval on good recall', () => {
    const res = reviewCard({ ease: 2.5, interval: 6, repetitions: 2 }, 4);
    expect(res.repetitions).toBe(3);
    expect(res.interval).toBe(15);
  });
});

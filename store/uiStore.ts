import { create } from 'zustand';
import type { Badge, Lang, Theme } from '@/types';

export type ColorPalette = 'violet' | 'saffron' | 'emerald' | 'ocean' | 'rose';

interface UIState {
  theme: Theme;
  palette: ColorPalette;
  lang: Lang;
  sidebarOpen: boolean;
  activeSubjectCode: string | null;
  activeTopicCode: string | null;
  levelUpModal: { open: boolean; level: number; xp: number } | null;
  badgeQueue: Badge[];
  setTheme: (theme: Theme, userId?: string) => void;
  setPalette: (palette: ColorPalette, userId?: string) => void;
  setLang: (lang: Lang) => void;
  setSidebarOpen: (open: boolean) => void;
  setActiveSubject: (code: string | null) => void;
  setActiveTopic: (code: string | null) => void;
  showLevelUp: (level: number, xp: number) => void;
  closeLevelUp: () => void;
  enqueueBadges: (badges: Badge[]) => void;
  shiftBadge: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'light',
  palette: 'violet',
  lang: 'en',
  sidebarOpen: false,
  activeSubjectCode: null,
  activeTopicCode: null,
  levelUpModal: null,
  badgeQueue: [],
  setTheme: (theme, userId) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    if (typeof window !== 'undefined' && userId) {
      localStorage.setItem(`mppsc_theme_${userId}`, theme);
    }
    set({ theme });
  },
  setPalette: (palette, userId) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-palette', palette);
    }
    if (typeof window !== 'undefined' && userId) {
      localStorage.setItem(`mppsc_palette_${userId}`, palette);
    }
    set({ palette });
  },
  setLang: (lang) => set({ lang }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setActiveSubject: (activeSubjectCode) => set({ activeSubjectCode }),
  setActiveTopic: (activeTopicCode) => set({ activeTopicCode }),
  showLevelUp: (level, xp) => set({ levelUpModal: { open: true, level, xp } }),
  closeLevelUp: () => set({ levelUpModal: null }),
  enqueueBadges: (badges) =>
    set((s) => ({
      badgeQueue: [
        ...s.badgeQueue,
        ...badges.filter((b) => !s.badgeQueue.some((q) => q.id === b.id)),
      ],
    })),
  shiftBadge: () => set((s) => ({ badgeQueue: s.badgeQueue.slice(1) })),
}));

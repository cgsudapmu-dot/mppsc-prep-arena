import { create } from 'zustand';
import type { Lang, Theme } from '@/types';

interface UIState {
  theme: Theme;
  lang: Lang;
  sidebarOpen: boolean;
  activeSubjectCode: string | null;
  activeTopicCode: string | null;
  levelUpModal: { open: boolean; level: number; xp: number } | null;
  setTheme: (theme: Theme) => void;
  setLang: (lang: Lang) => void;
  setSidebarOpen: (open: boolean) => void;
  setActiveSubject: (code: string | null) => void;
  setActiveTopic: (code: string | null) => void;
  showLevelUp: (level: number, xp: number) => void;
  closeLevelUp: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'dark',
  lang: 'en',
  sidebarOpen: false,
  activeSubjectCode: null,
  activeTopicCode: null,
  levelUpModal: null,
  setTheme: (theme) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    set({ theme });
  },
  setLang: (lang) => set({ lang }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setActiveSubject: (activeSubjectCode) => set({ activeSubjectCode }),
  setActiveTopic: (activeTopicCode) => set({ activeTopicCode }),
  showLevelUp: (level, xp) => set({ levelUpModal: { open: true, level, xp } }),
  closeLevelUp: () => set({ levelUpModal: null }),
}));

import { create } from 'zustand';
import type { DailyQuest } from '@/types';

interface QuestState {
  dailyQuests: DailyQuest[];
  setDailyQuests: (quests: DailyQuest[]) => void;
  updateQuestProgress: (questId: string, progress: number, completed: boolean) => void;
}

export const useQuestStore = create<QuestState>((set) => ({
  dailyQuests: [],
  setDailyQuests: (dailyQuests) => set({ dailyQuests }),
  updateQuestProgress: (questId, progress, completed) =>
    set((state) => ({
      dailyQuests: state.dailyQuests.map((q) =>
        q.id === questId ? { ...q, progress, completed } : q
      ),
    })),
}));

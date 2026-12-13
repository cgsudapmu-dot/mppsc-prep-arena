export type Lang = 'en' | 'hi';
export type Theme = 'dark' | 'light';
export type Priority = 'very_high' | 'high' | 'medium' | 'low';
export type Paper = 'I' | 'II';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type AttemptMode = 'practice' | 'quiz' | 'mock' | 'srs';

export interface Profile {
  id: string;
  name: string;
  avatar_url: string | null;
  lang: Lang;
  theme: Theme;
  exam_date: string;
  daily_hours: number;
  xp: number;
  level: number;
  coins: number;
  streak: number;
  longest_streak: number;
  last_active_date: string | null;
  frozen_streaks: number;
  leaderboard_opt_in: boolean;
  token_budget_month: number;
  token_used_month: number;
  created_at: string;
}

export interface Subject {
  id: string;
  code: string;
  name_en: string;
  name_hi: string;
  paper: Paper;
  unit_no: number;
  icon: string;
  color: string;
  priority: Priority;
  est_hours: number;
  created_at: string;
}

export interface Topic {
  id: string;
  subject_id: string;
  code: string;
  name_en: string;
  name_hi: string;
  description_en: string | null;
  description_hi: string | null;
  priority: Priority;
  est_hours: number;
  created_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  subject_id: string | null;
  topic_id: string | null;
  title: string;
  content_json: unknown[];
  content_text: string;
  tags: string[];
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  user_id: string;
  subject_id: string | null;
  topic_id: string | null;
  note_id: string | null;
  cloudinary_public_id: string;
  cloudinary_url: string;
  width: number | null;
  height: number | null;
  size_bytes: number | null;
  ocr_text: string;
  created_at: string;
}

export interface MCQ {
  id: string;
  subject_id: string;
  topic_id: string | null;
  difficulty: Difficulty;
  question_en: string;
  question_hi: string | null;
  options_en: string[];
  options_hi: string[] | null;
  correct_index: number;
  explanation_en: string | null;
  explanation_hi: string | null;
  source: string;
  ai_generated: boolean;
  created_at: string;
}

export interface MCQAttempt {
  id: string;
  user_id: string;
  mcq_id: string;
  selected_index: number;
  is_correct: boolean;
  time_spent_sec: number;
  mode: AttemptMode;
  attempted_at: string;
}

export interface Quiz {
  id: string;
  user_id: string;
  type: 'daily' | 'weekly' | 'topic' | 'boss';
  subject_id: string | null;
  topic_id: string | null;
  mcq_ids: string[];
  started_at: string;
  ended_at: string | null;
  score: number | null;
  max_score: number | null;
  duration_sec: number | null;
  created_at: string;
}

export interface Mock {
  id: string;
  user_id: string;
  paper_type: 'I' | 'II' | 'sectional';
  subject_id: string | null;
  mcq_ids: string[];
  started_at: string;
  ended_at: string | null;
  score: number | null;
  raw_correct: number;
  raw_wrong: number;
  raw_unattempted: number;
  breakdown_json: Record<string, { correct: number; wrong: number; unattempted: number; score: number }>;
  duration_sec: number | null;
  created_at: string;
}

export interface ChatThread {
  id: string;
  user_id: string;
  title: string;
  model: string;
  created_at: string;
}

export interface ChatCitation {
  title: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  thread_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  tokens_in: number;
  tokens_out: number;
  citations: ChatCitation[];
  created_at: string;
}

export interface Badge {
  id: string;
  code: string;
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  icon: string;
  condition_json: Record<string, unknown>;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  awarded_at: string;
}

export interface Quest {
  id: string;
  code: string;
  type: 'daily' | 'weekly';
  description_en: string;
  description_hi: string;
  target: number;
  metric: string;
  reward_xp: number;
  reward_coins: number;
}

export interface DailyQuest {
  id: string;
  user_id: string;
  quest_id: string;
  date: string;
  progress: number;
  completed: boolean;
  quest?: Quest;
}

export interface SRSCard {
  id: string;
  user_id: string;
  mcq_id: string;
  ease: number;
  interval: number;
  repetitions: number;
  due_date: string;
  last_reviewed_at: string | null;
  mcq?: MCQ;
}

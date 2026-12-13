-- MPPSC Prep Arena — Initial Schema
-- Postgres 15+

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Aspirant',
  avatar_url text,
  lang text not null default 'en' check (lang in ('en', 'hi')),
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  exam_date date not null default '2027-05-02',
  daily_hours int not null default 6 check (daily_hours between 1 and 16),
  xp int not null default 0,
  level int not null default 1,
  coins int not null default 0,
  streak int not null default 0,
  longest_streak int not null default 0,
  last_active_date date,
  frozen_streaks int not null default 0,
  leaderboard_opt_in boolean not null default true,
  token_budget_month int not null default 500000,
  token_used_month int not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Subjects
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name_en text not null,
  name_hi text not null,
  paper text not null check (paper in ('I', 'II')),
  unit_no int not null,
  icon text not null,
  color text not null,
  priority text not null check (priority in ('very_high', 'high', 'medium', 'low')),
  est_hours int not null,
  created_at timestamptz not null default now()
);

-- 3. Topics
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  code text unique not null,
  name_en text not null,
  name_hi text not null,
  description_en text,
  description_hi text,
  priority text not null check (priority in ('very_high', 'high', 'medium', 'low')),
  est_hours numeric(4,1) not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_topics_subject on public.topics(subject_id);

-- 4. Topic Progress
create table if not exists public.topic_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  studied boolean not null default false,
  study_minutes int not null default 0,
  last_studied_at timestamptz,
  unique(user_id, topic_id)
);

-- 5. Notes
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  title text not null,
  content_json jsonb not null default '[]'::jsonb,
  content_text text not null default '',
  tags text[] not null default '{}',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_notes_user on public.notes(user_id);
create index if not exists idx_notes_subject on public.notes(subject_id);
create index if not exists idx_notes_tags on public.notes using gin(tags);
create index if not exists idx_notes_fts on public.notes using gin(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content_text, '')));

-- 6. Photos
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  note_id uuid references public.notes(id) on delete set null,
  cloudinary_public_id text not null,
  cloudinary_url text not null,
  width int,
  height int,
  size_bytes int,
  ocr_text text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_photos_user on public.photos(user_id);
create index if not exists idx_photos_fts on public.photos using gin(to_tsvector('english', coalesce(ocr_text, '')));

-- 7. MCQs
create table if not exists public.mcqs (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  question_en text not null,
  question_hi text,
  options_en text[] not null,
  options_hi text[],
  correct_index int not null check (correct_index >= 0 and correct_index <= 3),
  explanation_en text,
  explanation_hi text,
  source text not null default 'manual',
  ai_generated boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_mcqs_subject on public.mcqs(subject_id);
create index if not exists idx_mcqs_topic on public.mcqs(topic_id);

-- 8. MCQ Attempts
create table if not exists public.mcq_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mcq_id uuid not null references public.mcqs(id) on delete cascade,
  selected_index int not null,
  is_correct boolean not null,
  time_spent_sec int not null default 0,
  mode text not null check (mode in ('practice', 'quiz', 'mock', 'srs')),
  attempted_at timestamptz not null default now()
);
create index if not exists idx_mcq_attempts_user on public.mcq_attempts(user_id, attempted_at desc);
create index if not exists idx_mcq_attempts_mcq on public.mcq_attempts(mcq_id);

-- 9. Quizzes
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('daily', 'weekly', 'topic', 'boss')),
  subject_id uuid references public.subjects(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  mcq_ids uuid[] not null default '{}',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  score numeric,
  max_score numeric,
  duration_sec int,
  created_at timestamptz not null default now()
);
create index if not exists idx_quizzes_user on public.quizzes(user_id, created_at desc);

-- 10. Mocks
create table if not exists public.mocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  paper_type text not null check (paper_type in ('I', 'II', 'sectional')),
  subject_id uuid references public.subjects(id) on delete set null,
  mcq_ids uuid[] not null default '{}',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  score numeric,
  raw_correct int not null default 0,
  raw_wrong int not null default 0,
  raw_unattempted int not null default 0,
  breakdown_json jsonb not null default '{}'::jsonb,
  duration_sec int,
  created_at timestamptz not null default now()
);
create index if not exists idx_mocks_user on public.mocks(user_id, created_at desc);

-- 11. Chat Threads & Messages
create table if not exists public.chat_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New Chat',
  model text not null default 'google/gemini-flash-1.5',
  created_at timestamptz not null default now()
);
create index if not exists idx_chat_threads_user on public.chat_threads(user_id, created_at desc);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.chat_threads(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  tokens_in int not null default 0,
  tokens_out int not null default 0,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_chat_messages_thread on public.chat_messages(thread_id, created_at asc);

-- 12. XP Log
create table if not exists public.xp_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount int not null,
  reason text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_xp_log_user on public.xp_log(user_id, created_at desc);

-- 13. Badges
create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name_en text not null,
  name_hi text not null,
  description_en text not null,
  description_hi text not null,
  icon text not null,
  condition_json jsonb not null
);

create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  unique(user_id, badge_id)
);

-- 14. Quests
create table if not exists public.quests (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text not null check (type in ('daily', 'weekly')),
  description_en text not null,
  description_hi text not null,
  target int not null,
  metric text not null,
  reward_xp int not null,
  reward_coins int not null
);

create table if not exists public.daily_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quest_id uuid not null references public.quests(id) on delete cascade,
  date date not null default current_date,
  progress int not null default 0,
  completed boolean not null default false,
  unique(user_id, quest_id, date)
);

-- 15. Streak Freezes
create table if not exists public.streak_freezes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  used_on date not null default current_date
);

-- 16. Leaderboard Weekly
create table if not exists public.leaderboard_weekly (
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  xp int not null default 0,
  rank int not null default 0,
  primary key (user_id, week_start)
);

-- 17. SRS Queue
create table if not exists public.srs_queue (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mcq_id uuid not null references public.mcqs(id) on delete cascade,
  ease numeric not null default 2.5,
  interval int not null default 1,
  repetitions int not null default 0,
  due_date date not null default current_date,
  last_reviewed_at timestamptz,
  unique(user_id, mcq_id)
);
create index if not exists idx_srs_due on public.srs_queue(user_id, due_date);

-- 18. Notifications & Push Subscriptions
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  keys jsonb not null,
  created_at timestamptz not null default now()
);

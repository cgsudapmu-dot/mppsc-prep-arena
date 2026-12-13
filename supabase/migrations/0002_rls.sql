-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.topic_progress enable row level security;
alter table public.notes enable row level security;
alter table public.photos enable row level security;
alter table public.mcqs enable row level security;
alter table public.mcq_attempts enable row level security;
alter table public.quizzes enable row level security;
alter table public.mocks enable row level security;
alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;
alter table public.xp_log enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.quests enable row level security;
alter table public.daily_quests enable row level security;
alter table public.streak_freezes enable row level security;
alter table public.leaderboard_weekly enable row level security;
alter table public.srs_queue enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;

-- Public read-only tables
create policy "Public read subjects" on public.subjects for select using (true);
create policy "Public read topics" on public.topics for select using (true);
create policy "Authenticated manage topics" on public.topics
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Public read mcqs" on public.mcqs for select using (true);
create policy "Public read badges" on public.badges for select using (true);
create policy "Public read quests" on public.quests for select using (true);
create policy "Public read leaderboard_weekly" on public.leaderboard_weekly for select using (true);

-- Profiles (id = auth.uid())
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Public read opted-in profiles for leaderboard" on public.profiles
  for select using (leaderboard_opt_in = true);

-- User-owned tables
create policy "Users manage own topic_progress" on public.topic_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own notes" on public.notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own photos" on public.photos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own mcq_attempts" on public.mcq_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own quizzes" on public.quizzes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own mocks" on public.mocks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own chat_threads" on public.chat_threads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own chat_messages" on public.chat_messages
  for all using (
    exists (
      select 1 from public.chat_threads t
      where t.id = chat_messages.thread_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.chat_threads t
      where t.id = chat_messages.thread_id and t.user_id = auth.uid()
    )
  );

create policy "Users manage own xp_log" on public.xp_log
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own user_badges" on public.user_badges
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own daily_quests" on public.daily_quests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own streak_freezes" on public.streak_freezes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own srs_queue" on public.srs_queue
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own notifications" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own push_subscriptions" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

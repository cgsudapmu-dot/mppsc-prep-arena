-- Persistent Daily & Monthly Current Affairs (saves AI tokens across all users)
create table if not exists public.daily_current_affairs (
  id uuid primary key default gen_random_uuid(),
  date date unique not null,
  month_key text not null,
  summary_en text not null,
  summary_hi text,
  sources_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.daily_current_affairs enable row level security;
create policy "Public read daily_current_affairs" on public.daily_current_affairs for select using (true);

grant select on public.daily_current_affairs to anon, authenticated;
grant all on public.daily_current_affairs to service_role;

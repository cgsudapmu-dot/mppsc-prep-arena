-- Triggers and RPC functions

-- 1. Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1), 'Aspirant'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. updated_at trigger on notes
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at
  before update on public.notes
  for each row execute procedure public.set_updated_at();

-- 3. Award XP & Coins + recompute level
create or replace function public.award_xp(amount int, reason text)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_old_level int;
  v_new_xp int;
  v_new_level int;
  v_new_coins int;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select level into v_old_level from public.profiles where id = v_user_id;

  update public.profiles
  set
    xp = greatest(0, xp + amount),
    coins = greatest(0, coins + amount),
    level = floor(sqrt(greatest(0, xp + amount) / 100.0))::int + 1
  where id = v_user_id
  returning xp, level, coins into v_new_xp, v_new_level, v_new_coins;

  insert into public.xp_log (user_id, amount, reason)
  values (v_user_id, amount, reason);

  return jsonb_build_object(
    'xp', v_new_xp,
    'level', v_new_level,
    'coins', v_new_coins,
    'leveled_up', (v_new_level > coalesce(v_old_level, 1))
  );
end;
$$;

-- 4. Touch Streak (handles daily increment & streak freeze)
create or replace function public.touch_streak()
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_last date;
  v_streak int;
  v_longest int;
  v_freezes int;
  v_diff int;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select last_active_date, streak, longest_streak, frozen_streaks
  into v_last, v_streak, v_longest, v_freezes
  from public.profiles
  where id = v_user_id;

  if v_last = v_today then
    return jsonb_build_object('streak', v_streak, 'longest_streak', v_longest, 'frozen_streaks', v_freezes, 'updated', false);
  end if;

  if v_last is null then
    v_streak := 1;
  else
    v_diff := v_today - v_last;
    if v_diff = 1 then
      v_streak := v_streak + 1;
    elsif v_diff = 2 and v_freezes > 0 then
      v_freezes := v_freezes - 1;
      v_streak := v_streak + 1;
      insert into public.streak_freezes (user_id, used_on) values (v_user_id, v_today - 1);
    else
      v_streak := 1;
    end if;
  end if;

  -- Earn 1 freeze every 7-day milestone (max 3)
  if v_streak > 0 and (v_streak % 7 = 0) and v_freezes < 3 then
    v_freezes := v_freezes + 1;
  end if;

  v_longest := greatest(coalesce(v_longest, 0), v_streak);

  update public.profiles
  set
    streak = v_streak,
    longest_streak = v_longest,
    last_active_date = v_today,
    frozen_streaks = v_freezes
  where id = v_user_id;

  return jsonb_build_object('streak', v_streak, 'longest_streak', v_longest, 'frozen_streaks', v_freezes, 'updated', true);
end;
$$;

-- 5. Topic Mastery Score (0..100)
create or replace function public.topic_mastery(p_topic_id uuid, p_user_id uuid)
returns numeric
language plpgsql
stable
security definer set search_path = public
as $$
declare
  v_accuracy numeric := 0;
  v_time_ratio numeric := 0;
  v_note_score numeric := 0;
  v_est_minutes numeric := 60;
  v_studied_minutes numeric := 0;
  v_note_count int := 0;
begin
  select coalesce(avg(case when a.is_correct then 100.0 else 0.0 end), 0)
  into v_accuracy
  from public.mcq_attempts a
  join public.mcqs m on m.id = a.mcq_id
  where a.user_id = p_user_id and m.topic_id = p_topic_id;

  select coalesce(t.est_hours, 1.0) * 60.0 into v_est_minutes
  from public.topics t where t.id = p_topic_id;

  select coalesce(tp.study_minutes, 0) into v_studied_minutes
  from public.topic_progress tp
  where tp.user_id = p_user_id and tp.topic_id = p_topic_id;

  v_time_ratio := least(100.0, (v_studied_minutes / greatest(1.0, v_est_minutes)) * 100.0);

  select count(*) into v_note_count
  from public.notes n
  where n.user_id = p_user_id and n.topic_id = p_topic_id;

  v_note_score := least(100.0, v_note_count * 50.0);

  return round((0.5 * v_accuracy) + (0.3 * v_time_ratio) + (0.2 * v_note_score), 1);
end;
$$;

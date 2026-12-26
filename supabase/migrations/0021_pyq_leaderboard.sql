-- PYQ leaderboard: a student picks a name shown only on the leaderboard
-- (kept separate from display_name, which stays locked to the Google
-- account), and a function returns each course's ranking without ever
-- exposing a user id, email, or anyone's real account name.
-- Apply in the SQL editor, after 0020_pyq_time.sql.

alter table public.profiles
  add column leaderboard_name text,
  add constraint profiles_leaderboard_name_len
    check (leaderboard_name is null or char_length(leaderboard_name) between 1 and 40);

-- Already settable by the student: "profiles: update own" (0001_init.sql)
-- allows any column except the ones guard_profile_update blocks (role,
-- is_iitm, display_name), and leaderboard_name is not one of those.

-- Reads every student's pyq_progress despite its own-row RLS (SECURITY
-- DEFINER), but returns only a chosen name plus a course total: the number
-- of marks earned across that course's week papers ("solved") and the
-- percent of available marks that is ("accuracy"). Students who have not
-- chosen a leaderboard name, or have no scored attempt in this course,
-- are left out.
create or replace function public.pyq_leaderboard(course_code text)
returns table(name text, solved bigint, accuracy numeric)
language sql
security definer set search_path = public
stable
as $$
  select
    p.leaderboard_name as name,
    sum(coalesce((entry.value ->> 'earned')::numeric, 0))::bigint as solved,
    round(
      100 * sum(coalesce((entry.value ->> 'earned')::numeric, 0))
      / sum((entry.value ->> 'max')::numeric),
      1
    ) as accuracy
  from public.pyq_progress pp
  join public.profiles p on p.id = pp.user_id
  cross join lateral jsonb_each(coalesce(pp.data -> 'best', '{}'::jsonb)) as entry(key, value)
  where p.leaderboard_name is not null
    and entry.key ~ ('^week-' || lower(course_code) || '-[0-9]+$')
  group by pp.user_id, p.leaderboard_name
  having sum((entry.value ->> 'max')::numeric) > 0
  order by solved desc, accuracy desc
  limit 200;
$$;

revoke all on function public.pyq_leaderboard(text) from public;
grant execute on function public.pyq_leaderboard(text) to authenticated, anon;

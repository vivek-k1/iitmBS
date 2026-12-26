-- Fix: pyq_leaderboard (0021) only matched the synthetic "week-<code>-N"
-- practice sessions, so a real exam paper (id "cs3002-2026-t3-endterm-an",
-- no "week-" prefix) never counted even though its score is scored the
-- same way. Match the course code as a hyphen-delimited token anywhere in
-- the paper id instead, so real papers, week sessions and mixes all count.
-- Apply in the SQL editor, after 0021_pyq_leaderboard.sql.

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
    and entry.key ~ ('(^|-)' || lower(course_code) || '(-|$)')
  group by pp.user_id, p.leaderboard_name
  having sum((entry.value ->> 'max')::numeric) > 0
  order by solved desc, accuracy desc
  limit 200;
$$;

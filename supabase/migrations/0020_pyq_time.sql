-- Total time that visitors spend in PYQ practice, in seconds.
-- The count starts at 92 h 26 min, the time already used since the launch.
-- The browser reports active time in small steps. One visitor can add at most
-- 8 hours a day, and one report counts at most 2 minutes.

create table public.pyq_time (
  id      int primary key default 1 check (id = 1),
  seconds bigint not null default 0
);

insert into public.pyq_time (id, seconds) values (1, 92 * 3600 + 26 * 60);

create table public.pyq_time_day (
  visitor_id uuid not null references public.visitors (id) on delete cascade,
  day        date not null,
  seconds    int not null default 0,
  primary key (visitor_id, day)
);

alter table public.pyq_time enable row level security;
alter table public.pyq_time_day enable row level security;
revoke all on public.pyq_time, public.pyq_time_day from public, anon, authenticated;

create or replace function public.pyq_time_total()
returns bigint
language sql
security definer set search_path = public
stable
as $$
  select coalesce((select seconds from public.pyq_time where id = 1), 0);
$$;

create or replace function public.record_pyq_time(p_visitor uuid, p_seconds int)
returns bigint
language plpgsql
security definer set search_path = public
as $$
declare
  v_day date := (timezone('utc', now()))::date;
  v_add int := least(greatest(coalesce(p_seconds, 0), 0), 120);
  v_before int := 0;
  v_after int;
begin
  if v_add > 0 and exists (select 1 from public.visitors where id = p_visitor) then
    select seconds into v_before from public.pyq_time_day
     where visitor_id = p_visitor and day = v_day;
    v_before := coalesce(v_before, 0);
    v_after := least(v_before + v_add, 8 * 3600);
    if v_after > v_before then
      insert into public.pyq_time_day (visitor_id, day, seconds)
      values (p_visitor, v_day, v_after)
      on conflict (visitor_id, day) do update set seconds = excluded.seconds;
      update public.pyq_time set seconds = seconds + (v_after - v_before) where id = 1;
    end if;
  end if;
  return public.pyq_time_total();
end;
$$;

revoke all on function public.pyq_time_total() from public, anon, authenticated;
revoke all on function public.record_pyq_time(uuid, int) from public, anon, authenticated;
grant execute on function public.pyq_time_total() to anon, authenticated;
grant execute on function public.record_pyq_time(uuid, int) to anon, authenticated;

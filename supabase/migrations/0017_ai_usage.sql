-- Ask AI daily quota: one counter per signed-in student. The Edge Function
-- calls take_ai_quota(); clients cannot read or edit the table directly.

create table public.ai_usage (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  day     date not null,
  hits    integer not null default 0 check (hits >= 0)
);

alter table public.ai_usage enable row level security;

revoke all on public.ai_usage from anon, authenticated;

create or replace function public.take_ai_quota(p_limit integer default 20)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  today date := (timezone('utc', now()))::date;
  current_hits integer;
  cap integer := greatest(1, least(coalesce(p_limit, 20), 50));
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;

  insert into public.ai_usage (user_id, day, hits)
  values (auth.uid(), today, 1)
  on conflict (user_id) do update
    set hits = case when public.ai_usage.day = today then public.ai_usage.hits + 1 else 1 end,
        day = today
  returning hits into current_hits;

  if current_hits > cap then
    update public.ai_usage set hits = cap where user_id = auth.uid();
    return -1;
  end if;

  return cap - current_hits;
end;
$$;

revoke all on function public.take_ai_quota(integer) from public, anon;
grant execute on function public.take_ai_quota(integer) to authenticated;

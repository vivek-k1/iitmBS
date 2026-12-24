-- Keep existing reviews. A reviewed row without a verdict can still be classified.
alter table public.link_check_findings
  add column verdict text check (verdict is null or (verdict in ('confirmed_broken', 'working') and reviewed));

grant update (verdict) on public.link_check_findings to authenticated;

-- Reopening a finding or seeing it fail again after a later scan clears its old verdict.
create function public.clear_reopened_link_verdict()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not new.reviewed then
    new.verdict := null;
  end if;
  return new;
end;
$$;

create trigger clear_reopened_link_verdict
  before update of reviewed on public.link_check_findings
  for each row execute function public.clear_reopened_link_verdict();

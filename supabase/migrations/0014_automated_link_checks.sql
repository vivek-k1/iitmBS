create table public.link_check_findings (
  id text primary key,
  location text not null check (length(location) between 1 and 80),
  label text not null check (length(label) between 1 and 350),
  url text not null check (length(url) <= 2000 and url ~* '^https?://[^[:space:]]+$'),
  detail text not null check (length(detail) <= 350),
  checked_at timestamptz not null,
  active boolean not null default true,
  reviewed boolean not null default false
);

alter table public.link_check_findings enable row level security;
revoke all on public.link_check_findings from public, anon, authenticated;
grant select, update (reviewed) on public.link_check_findings to authenticated;

create policy "link checks: moderator read" on public.link_check_findings
  for select to authenticated using (public.is_moderator());
create policy "link checks: moderator review" on public.link_check_findings
  for update to authenticated using (public.is_moderator()) with check (public.is_moderator());

create index link_check_findings_queue
  on public.link_check_findings (reviewed, checked_at desc, id) where active;

create function public.publish_link_health(p_token text, p_findings jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_checked_at timestamptz;
begin
  if length(p_token) < 32 or not exists (
    select 1 from vault.decrypted_secrets
    where name = 'link_health_ingest_token' and decrypted_secret = p_token
  ) then
    raise exception 'Link health publishing denied' using errcode = '42501';
  end if;

  if jsonb_typeof(p_findings) is distinct from 'array' then
    raise exception 'Expected a list of link findings' using errcode = '22023';
  end if;
  if jsonb_array_length(p_findings) > 10000 then
    raise exception 'Too many link findings' using errcode = '22023';
  end if;

  lock table public.link_check_findings in share row exclusive mode;
  v_checked_at := clock_timestamp();
  insert into public.link_check_findings as saved (id, location, label, url, detail, checked_at)
  select distinct on (finding.url, finding."where", finding.label)
    md5(jsonb_build_array(finding.url, finding."where", finding.label)::text),
    finding."where", finding.label, finding.url, coalesce(finding.detail, 'Unavailable'), v_checked_at
  from jsonb_to_recordset(p_findings) as finding("where" text, label text, url text, detail text)
  order by finding.url, finding."where", finding.label, finding.detail
  on conflict (id) do update set
    detail = excluded.detail,
    checked_at = excluded.checked_at,
    reviewed = saved.active and saved.reviewed,
    active = true;

  update public.link_check_findings set active = false where active and checked_at <> v_checked_at;
end;
$$;

revoke all on function public.publish_link_health(text, jsonb) from public, anon, authenticated;
grant execute on function public.publish_link_health(text, jsonb) to anon;

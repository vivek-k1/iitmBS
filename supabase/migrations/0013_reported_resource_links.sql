  -- Return only requested resource URLs with an approved, unresolved report.
  -- Do not expose submitters, report contents, or an enumerable report listing.
  create or replace function public.reported_resource_links(p_urls text[])
  returns text[]
  language sql
  stable
  security definer
  set search_path = ''
  as $$
    select case when coalesce(cardinality(p_urls), 0) between 1 and 100 then
      array(
        select distinct report.payload->>'url'
        from public.suggestions as report
        where report.kind = 'broken_link'
          and report.status = 'approved'
          and report.payload->>'url' = any(p_urls)
      )
    else array[]::text[] end;
  $$;

  revoke all on function public.reported_resource_links(text[]) from public;
  grant execute on function public.reported_resource_links(text[]) to anon, authenticated;

  create index if not exists suggestions_approved_broken_url
    on public.suggestions ((payload->>'url'))
    where kind = 'broken_link' and status = 'approved';

  create or replace function public.resolve_broken_link(p_id uuid)
  returns boolean
  language plpgsql
  security definer
  set search_path = ''
  as $$
  begin
    if auth.uid() is null or not coalesce(public.is_moderator(), false) then
      raise exception 'Moderator access required' using errcode = '42501';
    end if;

    update public.suggestions
    set status = 'merged', reviewer_id = auth.uid()
    where id = p_id and kind = 'broken_link' and status = 'approved';
    return found;
  end;
  $$;

  revoke all on function public.resolve_broken_link(uuid) from public;
  grant execute on function public.resolve_broken_link(uuid) to authenticated;

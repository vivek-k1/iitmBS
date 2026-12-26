-- Site feedback: one short note per signed-in person, shown as a drifting
-- "cloud" of bubbles on the landing page. Author can edit (re-submit) or
-- delete their own; moderators can edit or delete anyone's.

create table public.site_feedback (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  name       text,
  body       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id),
  constraint site_feedback_body check (length(body) between 1 and 300)
);

create index site_feedback_recent on public.site_feedback (created_at desc);

alter table public.site_feedback enable row level security;
revoke all on public.site_feedback from public, anon, authenticated;

-- -------------------------------------------------------------- read (public)
create or replace function public.site_feedback_list()
returns jsonb
language sql
security definer set search_path = public
stable
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'name', coalesce(nullif(name, ''), 'A student'), 'body', body
         ) order by created_at desc), '[]'::jsonb)
  from (select * from public.site_feedback order by created_at desc limit 40) t;
$$;

-- -------------------------------------------------------------- write (self)
create or replace function public.submit_site_feedback(p_name text, p_body text)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_body text := nullif(btrim(coalesce(p_body, '')), '');
  v_name text := nullif(btrim(coalesce(p_name, '')), '');
begin
  if auth.uid() is null then
    raise exception 'sign in to share feedback';
  end if;
  if v_body is null or length(v_body) > 300 then
    raise exception 'keep feedback under 300 characters';
  end if;
  if v_body ~* '(https?://|www\.)' then
    raise exception 'links are not allowed in feedback';
  end if;
  insert into public.site_feedback (user_id, name, body)
  values (auth.uid(), v_name, v_body)
  on conflict (user_id) do update
    set name = excluded.name, body = excluded.body, updated_at = now();
end;
$$;

create or replace function public.delete_site_feedback()
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'sign in first';
  end if;
  delete from public.site_feedback where user_id = auth.uid();
end;
$$;

-- ---------------------------------------------------------- moderator tools
create or replace function public.moderate_site_feedback_list()
returns jsonb
language plpgsql
security definer set search_path = public
stable
as $$
begin
  if not coalesce(public.is_moderator(), false) then
    raise exception 'moderators only';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', id, 'name', coalesce(nullif(name, ''), 'A student'),
             'body', body, 'created_at', created_at
           ) order by created_at desc)
    from public.site_feedback
  ), '[]'::jsonb);
end;
$$;

create or replace function public.moderate_edit_site_feedback(p_id uuid, p_body text)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_body text := nullif(btrim(coalesce(p_body, '')), '');
begin
  if not coalesce(public.is_moderator(), false) then
    raise exception 'moderators only';
  end if;
  if v_body is null or length(v_body) > 300 then
    raise exception 'keep feedback under 300 characters';
  end if;
  update public.site_feedback set body = v_body, updated_at = now() where id = p_id;
end;
$$;

create or replace function public.moderate_delete_site_feedback(p_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not coalesce(public.is_moderator(), false) then
    raise exception 'moderators only';
  end if;
  delete from public.site_feedback where id = p_id;
end;
$$;

revoke all on function public.site_feedback_list() from public, anon, authenticated;
revoke all on function public.submit_site_feedback(text, text) from public, anon, authenticated;
revoke all on function public.delete_site_feedback() from public, anon, authenticated;
revoke all on function public.moderate_site_feedback_list() from public, anon, authenticated;
revoke all on function public.moderate_edit_site_feedback(uuid, text) from public, anon, authenticated;
revoke all on function public.moderate_delete_site_feedback(uuid) from public, anon, authenticated;

grant execute on function public.site_feedback_list() to anon, authenticated;
grant execute on function public.submit_site_feedback(text, text) to authenticated;
grant execute on function public.delete_site_feedback() to authenticated;
grant execute on function public.moderate_site_feedback_list() to authenticated;
grant execute on function public.moderate_edit_site_feedback(uuid, text) to authenticated;
grant execute on function public.moderate_delete_site_feedback(uuid) to authenticated;

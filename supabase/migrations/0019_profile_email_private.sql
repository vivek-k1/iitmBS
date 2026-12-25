-- Security: 0018 copied every email address into public.profiles, where the
-- "profiles: read own" policy lets moderators read it and users can overwrite
-- their own copy. The admin functions now read the address from auth.users,
-- and the copy is removed. No address is lost: auth.users still has them all.
--
-- Also: a Google name longer than 60 characters broke the length rule from
-- 0010, so the first sign-in failed. The name is now cut to 60 characters.
-- Apply in the SQL editor.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, is_iitm)
  values (
    new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)), 60),
    coalesce(new.email, '') ~* '@(ds|es)\.study\.iitm\.ac\.in$'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.admin_user_directory()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', p.id,
      'name', p.display_name,
      'email', u.email,
      'role', p.role,
      'is_iitm', p.is_iitm,
      'created_at', p.created_at,
      'enrollment_count', (select count(*) from public.enrollments e where e.user_id = p.id)
    ) order by p.created_at desc)
    from public.profiles p
    join auth.users u on u.id = p.id
  ), '[]'::jsonb);
end;
$$;

create or replace function public.admin_ai_usage_summary()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'user_id', a.user_id,
      'name', p.display_name,
      'email', u.email,
      'day', a.day,
      'hits', a.hits
    ) order by a.day desc, a.hits desc)
    from public.ai_usage a
    join public.profiles p on p.id = a.user_id
    join auth.users u on u.id = a.user_id
    where a.day >= (timezone('utc', now()))::date - 30
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.admin_user_directory() from public, anon, authenticated;
grant execute on function public.admin_user_directory() to authenticated;
revoke all on function public.admin_ai_usage_summary() from public, anon, authenticated;
grant execute on function public.admin_ai_usage_summary() to authenticated;

alter table public.profiles drop column if exists email;

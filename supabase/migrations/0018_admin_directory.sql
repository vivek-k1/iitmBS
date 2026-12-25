-- Admin page: a user directory (name + email) and small usage dashboards for
-- one signed-in admin. Nothing here is readable by students or moderators —
-- every function below re-checks is_admin() itself, the same pattern
-- course_reviews_list()/submit_course_review() already use.
--
-- This migration only adds the email column + admin-only functions. It does
-- NOT grant anyone the 'admin' role — that is a one-time manual step, by
-- design (see ADMIN_PLAN.md): sign in once, then in the Supabase SQL editor:
--   update public.profiles set role = 'admin' where id = '<your auth.users id>';
-- Find your id under Authentication > Users in the Supabase dashboard.

-- ---------------------------------------------------------------- email
alter table public.profiles add column if not exists email text;

-- backfill existing accounts once; new ones are filled in by the trigger below
update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id and p.email is null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, is_iitm, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.email, '') ~* '@(ds|es)\.study\.iitm\.ac\.in$',
    new.email
  )
  on conflict (id) do update set email = coalesce(public.profiles.email, excluded.email);
  return new;
end;
$$;

-- ------------------------------------------------------- user directory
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
      'email', p.email,
      'role', p.role,
      'is_iitm', p.is_iitm,
      'created_at', p.created_at,
      'enrollment_count', (select count(*) from public.enrollments e where e.user_id = p.id)
    ) order by p.created_at desc)
    from public.profiles p
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.admin_user_directory() from public, anon, authenticated;
grant execute on function public.admin_user_directory() to authenticated;

-- an admin changes a role through the ordinary profiles update (already
-- allowed for admins by "profiles: update own" + guard_profile_update in
-- 0001_init.sql) — no new function needed for that.

-- ------------------------------------------------------------ AI usage
-- ai_usage has `revoke all ... from anon, authenticated` (0017), so even an
-- admin can't select it directly; this is the one sanctioned read path.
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
      'email', p.email,
      'day', a.day,
      'hits', a.hits
    ) order by a.day desc, a.hits desc)
    from public.ai_usage a
    join public.profiles p on p.id = a.user_id
    where a.day >= (timezone('utc', now()))::date - 30
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.admin_ai_usage_summary() from public, anon, authenticated;
grant execute on function public.admin_ai_usage_summary() to authenticated;

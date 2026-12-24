-- Security: a display name is copied from the Google account at first sign-in.
-- Cap its length and stop non-admins from changing it afterwards, so nobody can
-- rename themselves to look like an admin or moderator.
-- Apply in the SQL editor. If the first statement fails, a name is longer than
-- 60 characters: check with
--   select id, display_name from public.profiles where char_length(display_name) > 60;

alter table public.profiles
  add constraint profiles_display_name_len
  check (display_name is null or char_length(display_name) <= 60);

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'only an admin can change roles';
    end if;
    if new.is_iitm is distinct from old.is_iitm then
      raise exception 'is_iitm is set from the verified email only';
    end if;
    if new.display_name is distinct from old.display_name then
      raise exception 'display name is set from your Google account';
    end if;
  end if;
  return new;
end;
$$;

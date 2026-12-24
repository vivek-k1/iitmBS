-- Security: current_role_of(uuid) returns any user's role to whoever knows the
-- uuid. It is only needed inside is_moderator() and is_admin() (SECURITY
-- DEFINER, so they keep running it), so nobody should be able to call it.
-- Apply in the SQL editor.

revoke all on function public.current_role_of(uuid) from public, anon, authenticated;

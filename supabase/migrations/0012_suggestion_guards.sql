-- Security: suggestion links must be plain http(s) links, and a moderator can
-- only review a suggestion, not rewrite it. Apply in the SQL editor.
-- The constraint is NOT VALID: it checks every new or changed row and leaves
-- old rows alone, so it cannot fail on existing data.

alter table public.suggestions
  add constraint suggestions_url check (
    payload->>'url' is null
    or payload->>'url' = ''
    or payload->>'url' ~* '^https?://[^[:space:]]+$'
  ) not valid;

-- Moderators may change only status, reviewer_id and review_note from the
-- client. The approve-suggestion Edge Function runs with the service role
-- (no auth.uid()) and is still free to set status and pr_url.
create or replace function public.guard_suggestion_update()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if auth.uid() is not null then
    if new.user_id is distinct from old.user_id
       or new.course_code is distinct from old.course_code
       or new.kind is distinct from old.kind
       or new.payload is distinct from old.payload
       or new.pr_url is distinct from old.pr_url
       or new.created_at is distinct from old.created_at then
      raise exception 'a suggestion can be reviewed but not edited';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.guard_suggestion_update() from public, anon, authenticated;

drop trigger if exists guard_suggestion_update on public.suggestions;
create trigger guard_suggestion_update
  before update on public.suggestions
  for each row execute function public.guard_suggestion_update();

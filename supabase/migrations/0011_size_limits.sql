-- Security: size and shape limits so nobody can stuff the tables through the API.
-- Constraints are NOT VALID: they apply to every new or changed row and leave
-- existing rows alone, so this cannot fail on old data. Apply in the SQL editor.

-- suggestions: bounded payload and note
alter table public.suggestions
  add constraint suggestions_code check (course_code ~ '^[A-Za-z0-9]{3,12}$') not valid,
  add constraint suggestions_payload check (
    jsonb_typeof(payload) = 'object'
    and length(payload::text) <= 3000
    and coalesce(length(payload->>'label'), 0) <= 200
    and coalesce(length(payload->>'url'), 0) <= 500
    and coalesce(length(payload->>'desc'), 0) <= 1000
    and coalesce(length(payload->>'group'), 0) <= 100
    and coalesce(length(payload->>'by'), 0) <= 100
  ) not valid,
  add constraint suggestions_note check (review_note is null or length(review_note) <= 500) not valid;

-- per-user data: bounded text
alter table public.enrollments
  add constraint enrollments_shape check (
    length(term) <= 20 and course_code ~ '^[A-Za-z0-9]{3,12}$') not valid;

alter table public.lecture_progress
  add constraint lecture_progress_shape check (
    length(lecture_key) <= 100 and course_code ~ '^[A-Za-z0-9]{3,12}$') not valid;

alter table public.scores
  add constraint scores_shape check (
    length(term) <= 20 and course_code ~ '^[A-Za-z0-9]{3,12}$'
    and jsonb_typeof(inputs) = 'object' and length(inputs::text) <= 4000) not valid;

alter table public.degree_plans
  add constraint degree_plans_size check (
    length(grades::text) <= 20000 and length(terms::text) <= 50000) not valid;

-- per-user row caps
create or replace function public.limit_user_rows()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if tg_table_name = 'lecture_progress' then
    if (select count(*) from public.lecture_progress where user_id = new.user_id) >= 20000 then
      raise exception 'too many saved lectures';
    end if;
  elsif tg_table_name = 'enrollments' then
    if (select count(*) from public.enrollments where user_id = new.user_id) >= 300 then
      raise exception 'too many saved courses';
    end if;
  elsif tg_table_name = 'scores' then
    if (select count(*) from public.scores where user_id = new.user_id) >= 300 then
      raise exception 'too many saved marks';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.limit_user_rows() from public, anon, authenticated;

create trigger limit_user_rows before insert on public.lecture_progress
  for each row execute function public.limit_user_rows();
create trigger limit_user_rows before insert on public.enrollments
  for each row execute function public.limit_user_rows();
create trigger limit_user_rows before insert on public.scores
  for each row execute function public.limit_user_rows();

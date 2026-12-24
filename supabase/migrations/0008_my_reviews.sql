-- Dashboard: the signed-in person's own course reviews, newest first.
-- Apply after 0007_course_reviews.sql (SQL editor).

create or replace function public.my_course_reviews()
returns jsonb
language sql
security definer set search_path = public
stable
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'course', r.course_code,
           'term', r.term,
           'difficulty', r.difficulty,
           'workload', r.workload,
           'usefulness', r.usefulness,
           'grade', r.grade,
           'body', r.body,
           'hidden', r.hidden,
           'updated_at', r.updated_at) order by r.updated_at desc), '[]'::jsonb)
    from public.course_reviews r
   where r.user_id = auth.uid();
$$;

revoke all on function public.my_course_reviews() from public, anon, authenticated;
grant execute on function public.my_course_reviews() to authenticated;

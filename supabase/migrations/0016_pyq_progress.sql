-- PYQ practice progress: one private row per student (best scores, unfinished
-- attempts, wrong answers and bookmarks). Apply in the SQL editor.

create table public.pyq_progress (
  user_id    uuid primary key references public.profiles (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint pyq_progress_data check (jsonb_typeof(data) = 'object' and length(data::text) <= 200000)
);

alter table public.pyq_progress enable row level security;

create policy "pyq_progress: own row" on public.pyq_progress
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.pyq_progress from anon;
grant select, insert, update, delete on public.pyq_progress to authenticated;

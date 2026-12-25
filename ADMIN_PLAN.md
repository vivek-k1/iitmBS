# Admin page — plan

## Goal
A `/admin` page on iitmbs.co.in, visible and usable only when signed in as
Vivek (one specific email). First feature: a directory of every signed-in
user — name + email — plus a set of operational dashboards built on data
the site already collects.

## Why this needs more than "hide the page if email !== mine"
The site is a static export (GitHub Pages) — every byte of JS, including
any "if email === X" check, ships to everyone's browser. Hiding the page
client-side stops the page from being *useful* to a random visitor, but it
can't stop them from *reading other people's emails* if the data itself is
reachable. So the real gate has to sit where the data lives: Postgres row
level security (RLS) in Supabase, already the pattern this repo uses for
`/moderate` (`ModeratePanel` checks `profile.role` client-side, but the
query it runs is backed by an RLS policy that enforces the same rule
server-side — the UI check is just for a clean experience, not the lock).

The admin page follows the same shape:
- **Client-side**: hide the nav link and show "not available" unless
  `profile.role === "admin"` — same one-line check style as
  `moderate-panel.tsx` line 42.
- **Server-side (the actual lock)**: RLS policies on every table the page
  reads, keyed off `public.is_admin()` (already exists, `0001_init.sql`).
  No admin-only query ever goes out without an RLS policy backing it.

## Who is "admin"
`profiles.role` already has an `'admin'` value and `is_admin()` helper
(`0001_init.sql`). Two ways to grant it to one specific email, pick one:
1. **Self-granting** — extend `handle_new_user()` so a hardcoded email
   gets `role = 'admin'` on first sign-in. Zero manual steps, but the
   email is then a literal string in a migration file in a public repo.
2. **One-time manual grant** — Vivek signs in once, then runs
   `update profiles set role = 'admin' where id = '<his uid>'` in the
   Supabase SQL editor. No email in the repo at all; slightly more setup.

I'd default to (2) for a personal admin page — the repo is public, and
there's no reason the admin's email needs to be in it. Open question below.

## Data model changes
- Add `email text` to `profiles`, filled by `handle_new_user()` from
  `new.email`, backfilled once for existing rows from `auth.users`.
  (`profiles` has no email today — only `display_name`.)
- No other schema changes needed for v1: moderation, reviews, link
  checks, AI usage and PYQ progress tables all already exist
  (`0007`–`0017`).
- A narrow RLS policy: `profiles: admin reads all` — `using (is_admin())`
  — separate from the existing moderator policy, since moderators
  shouldn't see everyone's email, only admin should.

## Proposed features (v1 → later)
**v1 — User directory** (the ask: name + email for everyone)
- Table: name, email, role, IITM-verified badge, joined date, enrolled
  course count, last PYQ activity. Search by name/email. Sort by joined
  date.
- Role control: promote/demote student ↔ moderator (admin only, reuses
  the existing `is_admin()`-gated update policy).

**v2 — Operational dashboards** (built entirely on tables that already
exist, no new collection needed)
- **Moderation backlog**: pending `suggestions` count + oldest-pending age
  (shortcut into `/moderate`).
- **Link health**: `reported_resource_links` + `automated_link_checks` +
  `link_check_verdicts` — broken-link count by course, since this data is
  already being collected but has no dashboard today.
- **AI tutor usage**: daily `ai_usage` hits, so Haiku spend is visible
  without a Supabase dashboard login.
- **PYQ coverage**: per-course `ok` vs `needs_review` ratio from
  `data/pyq/catalog.json` — ties directly into today's Drive-sync work;
  shows at a glance which courses still need manual key review.
- **Course reviews queue**: unpublished/flagged `course_reviews`.
- **Site activity**: whatever `visit_baseline`/`stats` (0003/0004) already
  track, as a simple number, not a new analytics system.

**Not in scope for v1** (flag if you want any of these):
deleting/banning users, impersonating a user's session, editing other
users' private data (scores, progress) — all higher-risk, would need
their own RLS design and an audit log.

## Build plan
1. Migration: `profiles.email` + backfill + admin-read RLS policy.
2. Grant admin role to Vivek's account (method per the decision above).
3. `/admin` route + `AdminPanel` client component: user directory table,
   gated the same way `/moderate` is.
4. v2 dashboards, one at a time, each just a read query against an
   existing table — no new Edge Functions needed since nothing here
   requires `auth.users`-only fields (last-sign-in, email-confirmed) —
   if you want those too, that needs one Edge Function using the service
   role key, same pattern as `approve-suggestion`.

## Open questions
- Which email counts as "the admin" and how should it be granted
  (self-granting trigger vs. one-time manual SQL)?
- Build v1 (user directory) now, or just keep this as the plan for later?
- Any v2 dashboard you want bumped to v1, or anything to leave out
  entirely?

# BS Companion migration plan

Status: **approved 7 Dec 2026**, with one change: `Beta/` is the future project and is self-contained. Data, environment, catalog snapshot, term calendar, public assets, and the Supabase schema live inside `Beta/`. The app does not read the parent directory at build or runtime. The parent tree stays in place so the current site is not disturbed.

Reviewed against the repository on 7 Dec 2026. `Beta/` was empty. The live site is the static tree at the repo root. GitHub Pages deploys branches `Beta` and `main` by uploading the whole repository (`.github/workflows/static.yml`).

The Next.js stack in the rebuild brief is the right stack. The brief’s data model is not the repository’s data model. This file is the corrected contract.

## Architect’s corrections

These change the build. They are not optional polish.

1. **Lectures are `weeks_data`.** 4,624 lectures in 701 buckets. 56 distinct week labels, including `Week 0` through `Week 12` and named buckets such as `Sep 2026 term` and `Lectures`. The sidebar renders those labels. A hardcoded Week 0–11 tree drops buckets.
2. **PYQ arrays are empty** on all 65 lecture courses. 264 past papers are `resources[]` with `group: "Previous year questions"`. The PYQs tab filters that group.
3. **Catalog grouping lives in `courses.html`, not in the `program` field.** 77 list rows, 72 unique codes. `DA5004`, `DA5005`, `DA5006`, `DA5007`, and `EE4001` are listed under both BS electives and PG electives. Elective area subheads (Data Science, CS and Programming, and the rest) exist only in that HTML. The new catalog preserves section, subhead, order, and dual listing.
4. **Progress keys are a wire format shared with Supabase.** A lecture key is `{week label}|{n}`, plus `#k` when the same `n` repeats inside a week (`CS1001`, `CS1002`, `CS2007`, `CS2008`, `MA1001`, `MA1004`, `MS2001`). localStorage key is `companion-progress-{CODE}` with `CODE` uppercase. The hash slug lowercases the key, turns spaces into hyphens, `|` into `/`, and `#` into `~` (`#week-1/1.4`, `#syllabus`, `#tab-oppe`).
5. **Ratings stay on the existing RPCs.** `rate_course` and `rate_resource` are 1–5 stars. The compact control calls those functions. There is no new upvote table and no reviews-text table. The Reviews tab is the course star rating plus the public view count.
6. **`Beta/` owns its data.** Course JSON, grading, degree rules, NPTEL, links, updates, contributors, the scam alert, a catalog snapshot, and the term calendar are copied into `Beta/data`. Public config lives in `Beta/.env`. The Supabase schema and Edge Function are copied into `Beta/supabase`. The Next app reads `process.cwd()/data` only. The copied Edge Function still edits `data/courses/{stem}.json`, which is this folder once `Beta/` is the git root. Until then, set the function secret `GITHUB_DATA_DIR=Beta/data/courses`.
7. **The current site at the repo root stays up.** Root HTML and the Pages workflow are not switched in this build. `Beta/` is the project you will keep using.
8. **Old `.html` URLs get redirect stubs at cutover**, not during the first build. The sitemap has 82 locations under `https://iitmbsc-student-projects.github.io/the-companion/`.
9. **Login badges follow `tools/generate.py` `_login_badge`.** `auth: "iitm"` → IITM login required (130 resources). `auth: "public"` → no badge (1). `auth: "site"` → “Login needed for full access” (none today, keep the branch). Otherwise a `drive.google.com` URL is IITM login required, and a `discourse.onlinedegree.iitm.ac.in` URL is Discourse login required.
10. **Formulas are ported, not rewritten.** `assets/grading-engine.js` compiles each expression with `max` and `min` only, maps bands, checks eligibility (best-of), evaluates gates, fills weekly GAA, and binary-searches the end-term score. All 57 formulas, the Sep 2026 bands, and `pass_mark: 40` ship unchanged.

## Where the new app lives

```
Beta/                               the project from here on
  .env                              public Supabase URL, anon key, GoatCounter, GitHub repo, BASE_PATH
  data/                             full copy, plus catalog.json, term-syllabus.json, search-index.json
  public/                           logo, favicon, og image
  supabase/                         migrations and approve-suggestion
  src/app/
  src/lib/                          reads ./data inside this folder
  scripts/verify-migration.mjs
```

`next.config.mjs`: `output: 'export'`, `images: { unoptimized: true }`, `trailingSlash: true`. `basePath` and `assetPrefix` come from `BASE_PATH` in `Beta/.env` (`/the-companion` for GitHub Pages, empty for a Vercel root). No Route Handlers and no Server Actions. Supabase runs in the browser with the values in `Beta/.env`. A new course still requires a rebuild.

## 1. Data inventory

### Course files, `data/courses/*.json` (72)

| Field | Present | Role |
| --- | --- | --- |
| `stem`, `code`, `kind`, `title`, `program`, `credits`, `standfirst`, `instructor`, `term`, `prereq`, `resources` | 72/72 | Identity and resource list |
| `weeks_data` | 72/72 | Lecture tree. This is the playlist |
| `resources_note`, `pyq`, `syllabus` | 65/72 | Lecture courses. `pyq` is always `[]` |
| `syllabus_body_html` | 7/72 | Project pages. Contains embedded URLs. Render the HTML |
| `tips`, `tips_note` | 5/72 | Common problems on project courses. `tips[].t` is a Discourse topic id |
| `extra_tabs` | 11/72, 15 tabs | `oppe` (9), `website` (2), `live`, `ta`, `weekly`, `slides` |
| `hide_lectures` | 1/72 | `SE2002`. Lectures stay in the file (66). The page opens on the embedded site |

`kind`: 65 `lecture`, 7 `project` (`CS2003P`, `CS2006P`, `CS2008P`, `DA2001P`, `MS2001P`, `DA6006`, `DA6901`).

`program` counts: Foundation 8, Diploma / Programming 8, Diploma / Data Science 10, BSc / BS 5, BS elective 35, PG Diploma 5, MTech 1.

`credits`: 4 (64), 2 (5), 3 (2), 20 (1, `DA6901`). `term`: Every term (31), As offered (41).

**Lecture item:** `{ n, t, v, s, dv?, c? }`.

| Measure | Count |
| --- | --- |
| Lectures | 4,624 |
| With a YouTube id in `v` | 4,520 |
| `v` null | 104 (14 titled `No lecture linked yet`) |
| Slide URL `s` | 507 |
| Drive video `dv` | 10 |
| Code / Colab `c` | 19 |
| Courses with zero lectures | `DA6001`, `DA6002`, `DA6003`, `DA6005`, `DA6006`, `DA6901` |

`assets/search-index.json` has 65 courses and 4,610 lectures because it skips the placeholder title and then skips courses left with nothing. The command palette is generated from `weeks_data` with the same skip. The course page still lists placeholder rows.

`syllabus` object (65 courses): `description_paragraphs`, `faculty`, `faculty_note`, `weeks_text[{label, text}]`, `weeks_note`.

**Resource row** (734 rows, 453 unique `url`s, the same sheet is linked from many courses):

| Key | Rows |
| --- | --- |
| `label`, `url` | 734 |
| `group` | 712 (22 have no group; they appear under All and Other) |
| `desc` | 587 |
| `by` | 404 |
| `added` | 293 |
| `by_url` | 164 |
| `auth` | 131 (`iitm` 130, `public` 1) |

Largest groups: Previous year questions 264, Notes 147, Course material 141, Practice 24, then Guides, TA resources, Books, Project help, and smaller groups. Tabs are generated from the groups present on that course. Order: All, Previous year questions, Course material, Notes, Practice, then the remaining groups, then Other.

**Extra tab** keys: `id`, `label`, `standfirst`, optional `links_heading`, `links[]` (`url`, `label`, `by`, `desc`, `auth`, `by_url`, `group`), `embed`, `button`, `note`, `sessions[]` (live-session topics with `time` and `url`, `CS2001`).

### Other data files

| File | Shape | Counts |
| --- | --- | --- |
| `data/grading.json` | `term`, `source`, `levels[]`, `handbook`, `pass_mark` 40, `bands` S–E, `fail` U, `statuses` | 4 levels, **57 formulas**. Course keys: `code`, `title`, `level`, `inputs[]` (`id`, `label`, `hint`, `max`, `bonus`), `formula`, `elig` (`best`, `of`, `label`) on 54, `notes`, `gates` on 11, `weekly` on 40 |
| `data/degree.json` | milestones, foundation, diploma tracks, cores, elective caps, NPTEL max 8, apprenticeship max 12, PG CGPA min 8 | Credit rules for the planner. Includes `MA3015`, which has no course page |
| `data/dates.json` | Sep 2026, 11 items | Home “coming up” and My Term |
| `data/nptel.json` | 2 sections, rules, handbook URL | **289 courses**, 165 non-empty `swayam` URLs. Derived link `https://nptel.ac.in/courses/{id}` for every id |
| `data/links.json` | 7 groups | **49 items, 56 URLs**. Item keys include `pin`, `home`, `auth`, `src` |
| `data/updates.json` | `notes`, `resource_notes` | **47 notes** (site 12, res 19, untagged 16). `resource_notes` has 4 blurbs |
| `data/contributors.json` | one thanks group, `missing`, `contribute` | **85 names**, 3 contribute cards |
| `data/scam_alert.json` | 8 sections | **15 providers**, plus how / tricks / red flags / verify / paid / what IITM says / help |
| `assets/term-syllabus.js` | `window.TERM_SYLLABUS`, term `Sep 2026` | **77 courses**, each with `quiz1`, `quiz2`, `endterm` (`held`, `weeks`, `mode`). 31 codes are outside the DS catalog |

Graded courses with no page: `MA3015`, `EE2103`, `EE2105`, `EE2106`, `EE4103`, `EE5102`. Catalog courses with no formula: `BT4001`, `CS2003P`, `CS2006P`, `CS2008P`, `CS3021`, `CS4001`, `CS4003`, `CS4021`, `DA2001P`, `DA5005`, `DA6001`, `DA6002`, `DA6003`, `DA6005`, `DA6006`, `DA6901`, `MA3012`, `MA3014`, `MS2001P`, `MS3002`, `MS3033`.

### Link set the verifier must close

Every `resources[].url` and `by_url`, every lecture `s` / `dv` / `c`, every extra-tab link, embed, button, and session URL, every URL inside `syllabus_body_html`, every URL in `links.json`, `nptel.json` (including derived NPTEL course URLs), `scam_alert.json`, `contributors.json`, `grading.json`, `dates.json`, `degree.json`, and every Discourse URL built from `tips[].t`. Every YouTube id in `v` must still be on that course. Unique URL count in the JSON files today is 1,409 occurrences of stored `http` strings; the verifier uses the walk above, so derived links are included too.

## 2. Route mapping

Dynamic course param is the lowercase `stem`, matching `courses/ma1001.html`.

| Current file | New route | What moves with it |
| --- | --- | --- |
| `index.html` | `/` | Returning-term dashboard when `companion-enroll-{term}` is non-empty. First-visit prompt otherwise. Search, dates, latest updates, tools |
| `courses.html` | `/courses` | Level sections, subheads, dual listings, fuzzy search |
| `courses/{stem}.html` | `/courses/{stem}` | `generateStaticParams` over the 72 stems. Hashes `#week-1/1.4`, `#syllabus`, `#tab-{id}` |
| `calculator.html` | `/tools/calculator` | All 57 formulas |
| `planner.html` | `/tools/planner` | `degree.json` credit rules and CGPA |
| `my-term.html` | `/tools/my-term` | Enrollment, dates, reverse calculator |
| `nptel.html` | `/tools/nptel` | 289 rows, search, open-this-term filter |
| `account.html` | `/account` | Google sign-in, export, delete |
| `moderate.html` | `/moderate` | Suggestion queue |
| `links.html` | `/about/links` | 49 items |
| `contributors.html` | `/about/contributors` | 85 names |
| `updates.html` | `/about/updates` | 47 notes. Home shows the latest 5 |
| `scam-alert.html` | `/scam-alert` | Full page, plus a dismissible note on resource lists |
| `404.html` | `not-found` | Same disclaimer |
| `sitemap.xml` | generated at build | New paths now. Old paths remain as redirects after cutover |

Navbar: Dashboard, Courses, Tools (Calculator, Planner, My Term, NPTEL), About (Contributors, Updates, Important links), command palette, theme, account. Scam alert stays one click from the resource surface and from the footer. Footer keeps the unofficial-project disclaimer on every page.

Command palette index, built at build time and loaded on first open: 72 courses, lectures that are not the placeholder title, and the tool routes. NPTEL’s 289 rows stay searchable on `/tools/nptel` and in the palette as a separate result group so the home search does not lose them.

## 3. Logic mapping

| Current script | New module | Behavior to preserve |
| --- | --- | --- |
| `assets/config.js` | `Beta/.env` and `src/lib/config.ts` | Public Supabase URL, anon key, GoatCounter code `vikash60`, GitHub `iitmbsc-student-projects/the-companion`. Empty URL means fully static |
| `assets/theme.js` | `src/components/theme-provider.tsx` | Dark default, light toggle. Read `companion-theme`: `dark` and `light` stay; `current`, `pink`, `sky` map to dark |
| `assets/site.js` | `src/components/navbar.tsx`, `src/lib/search.ts` | Course/link menus, fuzzy match (stop-words, accent fold, optimal-string-alignment). `/` focuses search on the home page |
| `assets/search.js` | command palette lecture lane | Token score from `search-index` shape, regenerated from `weeks_data`. Deep link uses the slug above. Minimum query length 3 for lectures |
| `assets/term-syllabus.js` | imported JSON module | Same object. My Term and course calendar both read it. Do not split a second copy |
| `assets/sync.js` | `src/lib/sync.ts` | See Supabase section. localStorage remains what the UI reads |
| `assets/course.js` | `src/lib/progress.ts`, course hub | Watch toggle, per-week counts, resume = first unwatched in flat order, mark-week, `prog.last`, sidebar width keys `companion-sidebar` and `companion-sb-w`. Surface `s`, `dv`, and `c` on the lecture (the current player only shows `v` and `s`) |
| `assets/stats.js` | `src/lib/stats.ts` | `companion-visitor` uuid, `record_traffic`, `rate_course`, `resource_scores`, `rate_resource` |
| `assets/suggest.js` | course hub actions | Kinds `new_resource` and `broken_link`. Signed out: pre-filled GitHub issue. Signed in: insert into `suggestions` |
| `assets/home.js` | home dashboard | `companion-recent` (max 6), `companion-home-hide`, term card from enrollments, NPTEL word-start search |
| `assets/grading-engine.js` | `src/lib/grading.ts` | Port the five functions. Formulas stay strings from `grading.json` |
| `assets/calculator.js` | `/tools/calculator` | Inputs, weekly grid, eligibility line, gates, bonus, letter grade. Remembers `companion-calc-course` |
| `assets/my-term.js` | `/tools/my-term` | Pick list, next exam from dates + coverage, reverse “needed in the end term” |
| `assets/planner.js` | `/tools/planner` | Track `ba`/`dl`, NPTEL and apprenticeship caps, credit milestones, CGPA from bands. Key `companion-degree-plan` and level key used by the page |
| `assets/nptel.js` | `/tools/nptel` | Two tables, word-start search, open-this-term and credit filters. No storage |
| `assets/account.js` | `src/lib/auth.ts` | Google OAuth via `signInWithOAuth`, redirect back to the current URL without the hash. Profile row. Initials button |
| `assets/account-page.js` | `/account` | Download `companion-data.json`. `delete_my_account` RPC, then clear `companion-synced-*` |
| `assets/moderate.js` | `/moderate` | Moderator or admin only. Filter status and course. Approve calls the Edge Function. Reject updates status under RLS |
| `assets/scam.js` | `/scam-alert` | Provider search, section spy |
| `assets/counter.js` | optional footer | GoatCounter when the code is set |
| `assets/menu-data.js` | generated from the catalog snapshot | Dropdown counts. MTech stays out of the courses dropdown and on the page (`MENU_EXCLUDE`) |

`tools/generate.py` and `tools/dashboard` keep writing `data/courses` for now. They stop being the publisher of HTML at cutover. Do not delete them in the app PR.

## 4. Supabase integration

Client: `@supabase/supabase-js` against the URL and anon key in `Beta/.env` (the same public values that were in `assets/config.js`). The service role and `GITHUB_TOKEN` stay Edge Function secrets. They are not written into `Beta/`.

### Auth

1. `signInWithOAuth({ provider: 'google', options: { redirectTo } })` with `redirectTo` equal to the current page, hash stripped.
2. Trigger `handle_new_user` inserts `profiles`. `is_iitm` is true when the email matches `@(ds|es).study.iitm.ac.in`.
3. Roles: `student` (default), `moderator`, `admin`. Users cannot change `role` or `is_iitm`. Admins can. Promotion stays a SQL update, as in `supabase/README.md`.
4. Redirect allow-list already includes the GitHub Pages origin and `http://localhost:8000`. Local Next dev needs its origin added in the Supabase dashboard before OAuth works on localhost. That is a project setting, not a code change.

### Tables and RPCs (do not migrate the schema)

| Object | Use |
| --- | --- |
| `profiles` | Name, `is_iitm`, `role` |
| `enrollments` | `(user_id, term, course_code)`. Term string is `Sep 2026` |
| `lecture_progress` | `(user_id, course_code, lecture_key)` |
| `scores` | `inputs` jsonb per term and course |
| `degree_plans` | `track` `ba`\|`dl`, `nptel` 0–8, `apprenticeship` 0–12, `grades` jsonb |
| `suggestions` | kinds `new_resource` \| `broken_link` \| `correction`; status `pending` \| `approved` \| `rejected` \| `merged`. 20 pending cap |
| `site_stats`, `visitors`, `course_stats`, `course_ratings` | via `record_traffic` and `rate_course` only |
| `resource_ratings` | via `resource_scores` and `rate_resource` only |
| `delete_my_account()` | deletes the auth user; cascades |

### Sync rules (`assets/sync.js`)

UI always reads localStorage.

- **Lectures, first sign-in on a device:** pull server rows into a shadow map, merge them down into `companion-progress-*` (union), then upload local keys the server lacks. Flag `companion-synced-{uid}` so this upload happens once. A merge never clears a watched lecture.
- **Lectures, later:** `push(code, prog)` after 1.5s. Upsert added keys. Delete removed keys. This is the only path that un-watches.
- **Enrollments:** `getEnrollments(term)` uses the server list when it is non-empty, and otherwise uploads the local list. `setEnrollments` deletes the term’s rows and inserts the new set.
- **Scores:** server `inputs` win when present; otherwise keep local.
- **Degree plan:** a server row with a non-empty `grades` object wins; otherwise a local plan with grades is uploaded.
- On ready, dispatch the same moment the UI uses today (`companion-sync-ready`) so open course pages fold server ticks in without wiping ticks made during the request.

### Moderation

`moderate` page: select suggestions with the author’s `display_name` and `is_iitm`. Approve `POST`s `{ id }` to the `approve-suggestion` function with the user JWT. The function rechecks moderator or admin, then:

- `new_resource`: branch `suggestion/{id8}`, append one resource onto `data/courses/{stem}.json` (SHA guarded), open a PR. PR body still says to regenerate. After cutover that line becomes “rebuild the Next app”.
- `broken_link` and `correction`: open a GitHub issue.

Reject sets `status: rejected` and `reviewer_id` from the client, which RLS already allows.

## 5. Page behavior the new UI still has to cover

Home, when the active term has courses: greeting, term watch fraction, Synced or Local only, search trigger, course cards (mono code, title, `watched / total`, resume to the next unwatched lecture, PYQ and syllabus links), tool strip, latest five updates.

Home, with no term courses: pick-your-term prompt, Google restore, pills for Foundation, Diploma, and Degree linking into `/courses` sections.

Course hub: sticky code and title, 2px violet progress, `X / Y watched`. Sidebar 280px: filter, unwatched-only, expand/collapse, week tree with `4/12` counts and optimistic checkboxes. Main list is full-width rows (icon, full title, one-line description, author, login badge, star control). Suggest and report stay on the resource header. Syllabus shows `weeks_text`, faculty, and the term calendar. Extra tabs and project tips stay reachable. `SE2002` opens on the website embed.

Design tokens from the brief: dark `#09090B` / `#111113` / `#18181B` / `#27272A` / `#FAFAFA` / `#A1A1AA`; light `#FFFFFF` / `#F8FAFC` / `#F1F5F9` / `#E2E8F0` / `#09090B` / `#52525B`; accent `#8B5CF6` / `#7C3AED`; watched `#10B981`; IITM badge amber at 15% opacity. Inter (or Geist) for UI, JetBrains Mono for codes, weeks, counts, and grades. 1px borders, no drop shadows.

## 6. Build order (after approval)

1. Next.js + Tailwind + shadcn + fonts + theme provider inside `Beta/`. TypeScript types generated from the JSON shapes above. Catalog order snapshotted from `courses.html`.
2. Navbar, command palette, `useProgress`, `useActiveTerm`, auth and sync with the keys and rules above.
3. `/` and `/courses`.
4. `/courses/[stem]`.
5. Tools, account, moderate, about, scam alert.
6. `Beta/scripts/verify-migration.mjs`, then `npm run build`.

Root HTML is not deleted in steps 1–6.

## 7. Verification

`Beta/scripts/verify-migration.mjs` reads `Beta/data` as the app source, and also checks that copy against the original `data/` folder so the move itself dropped nothing. It fails the build if any of these differ:

- Every `code` in `data/courses` has a generated page under the export.
- Every URL in the link set in section 1 is present in the data modules the app imports, or in the static HTML for derived links (NPTEL id URLs, tip thread URLs, YouTube ids).
- The five dual-listed codes appear in both catalog sections.
- All 57 formulas are byte-identical to `grading.json`.
- Lecture key and slug functions match `tools/generate.py` `_lecture_keys` on every course, including the duplicate-`n` courses.
- `npm run build` exits 0 with `output: 'export'`.

Expected summary line: `missing courses: 0, missing links: 0, build: ok`.

## 8. Approval

Accepting this file means accepting the six decisions in the architecture review:

1. App, data, and environment all live in `Beta/`. The parent site stays up until you cut over.
2. Old `.html` URLs get redirect stubs at cutover.
3. `basePath` from the environment.
4. Star RPCs stay; no upvote table.
5. Dark default and light only, with the theme-key map above.
6. Course JSON remains the edit path. `generate.py` stops publishing HTML at cutover.

Reply to approve, or name the row to change. Phase 2 starts only after that.

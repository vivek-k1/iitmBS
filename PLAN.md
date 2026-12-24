# PYQ Practice Dashboard, Phase 1 plan

Status: **waiting for approval**. No application code until you say so.

This plan fits the repo as it is: Next.js 15, React 19, Tailwind, **static export** (`output: "export"`), course JSON in `data/`, attempts already stored in `localStorage`. There is no server, no Route Handler, and no Zustand. The exam UI has to stay inside that constraint. A backend would not make question switches faster; a prebuilt JSON file already in the browser will.

## What the Drive folder actually is

Root `1zcPjZvLRQZ0v_MGq4ydLVwkb7kAk0a32` is public. Two different trees:

| Tree | Shape | Filename |
| --- | --- | --- |
| `Diploma Level - Question Papers` (`1Z0G-TRYRB1u2cABINm3sqGh0W4OAMNkz`) | 13 course folders, e.g. `CS2002_Programming_…` | `cs2002_2024T1_Q1_AN.pdf` |
| `Degree Level - Question Papers` → `Papers by Course` (`1uAtW_MUvl-2sXKIckdsoqggLjJg9ENOd`) | 39 course folders, same pattern | `cs3001_2023T2_ET_FN.pdf` |
| Degree `Quiz 1` / `Quiz 2` / `End Term` | Subject-name folders | `2024T3_Advanced_Algorithms_2024_Oct_27_Quiz1_AN.pdf` |

`Papers by Course` and the Quiz/End Term trees overlap. Canonical ingest is **Diploma course folders + Degree `Papers by Course`**. The exam-type trees are a second pass, deduped, and only fill gaps (they carry an exact date the short names do not).

Filename grammar for the canonical files:

`{code}_{year}T{term}_{Q1|Q2|Q3|ET}_{AN|FN|NA}.pdf`

`Q1`/`Q2`/`Q3` → Quiz, `ET` → End Term, `AN`/`FN` → afternoon/forenoon, `NA` → no slot. **OPPE files were not in the samples.** The filter will include OPPE, but the catalog will only show it when a file actually says so.

Rough size: CS2002 alone is 60 PDFs; degree CS3001 is 33. Full sync is on the order of 1,000+ PDFs. That is an offline job, not a page load.

## 1. Tech stack

**Frontend (unchanged host).** Next.js static export, React 19, Tailwind, existing theme tokens (`--canvas`, `--surface`, `--ink`, `--good`, `--amber`). Add two libraries only:

- `zustand`, exam session and timer are separate stores. The rest of the site stays on `CompanionProvider`.
- `katex`, one global stylesheet. The client does **not** parse LaTeX while you click through questions.

**Ingestion (Node CLI, not a server).** `scripts/pyq/` run with `npm run pyq:sync`. Uses the Drive API v3 with an API key (the folder is public; no OAuth in the browser). Text extraction with `pdfjs-dist` in Node. Output is committed JSON, not a database.

**Storage.**

- `data/pyq/catalog.json`, subjects and paper cards. Small enough to ship with the library page.
- `public/pyq/papers/{paperId}.json`, one paper, fetched once when the session opens, then held in memory.
- `data/pyq/manifest.json`, Drive file id, `md5Checksum`, parse status. Reruns download only changed files.
- Original PDFs stay on Drive. “Download PDF” is the Drive file link. We do not commit PDF binaries (GitHub Pages and git would choke).
- Attempts, bookmarks, and the “report broken format” queue live in `localStorage` (`companion-pyq-attempt-{paperId}`, `companion-pyq-bookmarks`). No new Supabase table in v1.

**Why this is the zero-lag path.** The library never downloads a PDF or a question stem. Opening a paper is one static JSON fetch (typically tens to a couple hundred KB). After that, Next/Previous is a store update: memoized palette cells, pre-rendered KaTeX HTML already in the JSON, no layout work from a math engine. The countdown subscribes to its own store, so a 1s tick does not render the question or the palette. `localStorage` writes are debounced (~300ms) and flushed on hide/unload.

Parsing PDFs in the browser, or calling Drive on each visit, is the opposite of this and is out of scope.

## 2. JSON schema

`paperId` is stable and derived: `{code}-{year}-t{term}-{exam}-{slot}` → `cs2002-2024-t1-q1-an`.

```json
{
  "id": "cs2002-2024-t1-q1-an",
  "code": "CS2002",
  "subject": "Programming, Data Structures and Algorithms using Python",
  "level": "diploma",
  "examType": "quiz1",
  "term": "2024T1",
  "slot": "AN",
  "date": null,
  "totalMarks": 50,
  "driveFileId": "…",
  "pdfName": "cs2002_2024T1_Q1_AN.pdf",
  "parseStatus": "ok",
  "passages": [
    {
      "id": "p1",
      "html": "<p>…pre-rendered…</p>",
      "latex": [],
      "childIds": ["q4", "q5"]
    }
  ],
  "questions": [
    {
      "questionId": "cs2002-2024-t1-q1-an-q2",
      "paperQNumber": "2",
      "parentId": null,
      "marks": 1,
      "type": "mcq",
      "skipFromScore": false,
      "quality": "latex",
      "stemHtml": "<p>We have an input list…</p>",
      "latex": ["\\(x \\in \\mathbb{R}^{10}\\)"],
      "code": null,
      "options": [
        { "id": "a", "html": "<p>…</p>" }
      ],
      "answer": { "kind": "mcq", "optionIds": ["b"], "source": "official" },
      "solution": {
        "status": "missing",
        "steps": []
      }
    }
  ]
}
```

`type` is `mcq` | `msq` | `nat` | `comprehension`. A comprehension question has `parentId` pointing at `passages[].id`. The passage is not a scored row. The palette lists scored children only, and the pane shows the passage above the child.

`answer` shapes:

- MCQ: `{ "kind": "mcq", "optionIds": ["b"] }`
- MSQ: `{ "kind": "msq", "optionIds": ["a", "c"] }`, full set match, no partial credit unless a later key says otherwise
- NAT: `{ "kind": "nat", "value": "91", "tolerance": 0 }`

NAT input accepts an optional sign, decimals, and a single fraction `a/b` (e.g. `-3/4`, `0.5`). Grading parses both sides to a rational and compares exactly when `tolerance` is 0, otherwise with absolute tolerance. `3/4` and `0.75` match. Garbage input is “not answered”, not a crash.

`solution.status` is `official` | `reviewed` | `missing`. The UI reveals steps only for the first two. **We do not invent a worked solution and mark it correct.** Official keys are attached only when a key file or an explicit overlay says so. Step-by-step writeups are a reviewed overlay (`data/pyq/solutions/{paperId}.json`) merged at ingest, never generated in the browser.

`quality` is `latex` | `raw` | `needs_review` | `needs_ocr`. `needs_ocr` papers stay in the library as “PDF only” until a text layer exists. They do not enter CBT.

Boilerplate: a stem matching “confirm your subject / hall ticket / are you sure you have to write exam” is stored with `skipFromScore: true` and dropped from the palette, the timer budget, and the score. It remains in the JSON so we can audit the skip.

`stemHtml` is produced at ingest. KaTeX runs then; the client injects HTML. Raw equation screenshots are not the render path. Figures that are actually graphs (not formulas) are extracted to `public/pyq/assets/{paperId}/{n}.png` and referenced from `stemHtml`. If math survived only as a bitmap, `quality` is `needs_review` and the paper is hidden from CBT until the stem is LaTeX.

Catalog card (library only):

```json
{
  "id": "cs2002-2024-t1-q1-an",
  "code": "CS2002",
  "level": "diploma",
  "examType": "quiz1",
  "term": "2024T1",
  "slot": "AN",
  "questionCount": 17,
  "totalMarks": 50,
  "keyedCount": 0,
  "solutionCount": 0,
  "parseStatus": "ok"
}
```

Past attempts and best score are **not** in this file. The library reads them from `localStorage` on the client.

## 3. Folder structure

```
scripts/pyq/
  sync.mjs              list Drive, download changed PDFs to a gitignored cache
  parse-name.mjs        both filename grammars
  extract.mjs           pdfjs text + figure images
  normalize.mjs         questions, boilerplate, comprehension links
  render-math.mjs       text → latex → katex html
  grade.mjs             shared NAT/MCQ/MSQ grader, imported by the app too
data/pyq/
  catalog.json
  manifest.json
  solutions/            optional reviewed overlays
public/pyq/
  papers/{paperId}.json
  assets/{paperId}/
src/app/practice/page.tsx
src/app/practice/[paperId]/page.tsx
src/components/pyq/
  library.tsx
  exam-shell.tsx
  exam-timer.tsx          only subscriber to the timer store
  question-pane.tsx
  nat-field.tsx
  palette.tsx             memoized cells
  action-bar.tsx
  solution-block.tsx
  results.tsx
src/lib/pyq/
  types.ts
  store.ts                session store
  timer-store.ts
  grade.ts
  persist.ts              debounced localStorage
```

The root layout always mounts the navbar and `max-w-6xl`. The session route does not fork that layout. `ExamShell` is `fixed inset-0 z-50` and covers the chrome for CBT and learning mode. The library page stays in the normal page.

Component tree for a session:

```
ExamShell
  ExamTopBar
    section label, mode badge, theme (existing companion-theme)
    ExamTimer          isolated
  QuestionPane
    passage (if parentId)
    stem HTML
    options | NatField
    SolutionBlock      learning mode only
  Palette
    count, legend, PaletteCell × N, Submit
  ActionBar
    mark & next, clear, mark, previous, save & next
```

Session store fields the palette and pane subscribe to: `currentId`, `responses[id].status`, `responses[id].value`. Timer fields (`remainingMs`, `running`) are not in that store. Status values match the legend: `not_visited`, `not_answered`, `answered`, `marked`, `answered_marked`. Current question is a border on the cell, not a sixth stored status.

Keyboard: `←` / `→` previous/next, `Enter` in the NAT field saves and advances. Palette cells are buttons, so they stay usable without a mouse.

Modes on the same paper JSON:

- **CBT**, no check, no solution, countdown, submit locks the paper and runs the grader.
- **Learning**, single-question focus or a scroll view. `Check answer` grades that question and reveals a solution only when `status` is `official` or `reviewed`. Hints are the same steps, revealed one at a time, only when steps exist.
- **Review**, after submit: score, accuracy, attempted vs skipped, time spent, filter by correct / wrong / skipped, every keyed question’s solution.

Bookmark writes `questionId` into the local revision list. Report broken format appends `{ paperId, questionId, note, at }` to a local queue and shows it as sent on this device. Wiring that queue into the existing suggestion RPC is a later step, not part of the first five milestones.

## 4. Milestones

Each one is shippable and checked before the next starts.

1. **Ingest one course.** CLI lists Drive, parses both filename grammars, caches by md5, extracts text for `CS2002` only, writes `catalog.json` + one paper JSON. Hand-check that paper’s question count, types, and the hall-ticket skip against the PDF. No UI.
2. **Library.** `/practice` filters by level, subject, exam type, term, plus instant search over the catalog. Cards show counts, key coverage, and local best score. Download PDF and a summary (question types and marks) use catalog data. Papers with `needs_ocr` show as PDF-only.
3. **CBT shell.** Full-screen shell, isolated timer (pause/reset), five-state palette, action bar, NAT field, keyboard, debounced `localStorage`, “All responses saved”. Question switch stays in memory. Grading runs only where `answer` is present; unkeyed questions are “not keyed”, not scored as wrong.
4. **Learning mode.** Single vs scroll, `Check answer`, solution/hint reveal, bookmark, report broken format. KaTeX HTML from the JSON, dark and light themes both readable (no white math bitmaps).
5. **Results + full sync.** Submit screen and per-question review. Run the CLI across Diploma + `Papers by Course`, then fill gaps from Quiz/End Term trees. Solutions stay empty unless an overlay or a key file is merged. Publish only `parseStatus: "ok"` into CBT.

## 5. Edge cases

**Drive auth and quotas.** Public listing works with an API key. `scripts/pyq` reads `GOOGLE_DRIVE_API_KEY` from the environment and never puts it in client code. List calls use `pageSize=1000`, `fields` limited to id/name/md5/mimeType, concurrency 3, exponential backoff on 403/429. The manifest makes a rerun cheap. If the key is missing, the CLI exits before any download.

**Two trees, one paper.** Dedupe key is `code + term + examType + slot`. The canonical course-folder file wins. A dated file from the Quiz/End Term tree fills `date` or fills a paper the canonical tree lacks. Same bytes (md5) are never parsed twice.

**Scanned vs text PDFs.** If `pdfjs` returns almost no text, `parseStatus: "needs_ocr"` and the paper is PDF-only. We do not OCR in the browser and we do not block the milestone on Tesseract. OCR can be a later offline pass that writes the same JSON shape.

**LaTeX accuracy.** IITM papers often encode math as positioned glyphs or images. The normalizer only promotes a span to LaTeX when the conversion is mechanical (fractions, superscripts, `R^10`, Greek letters we can see in the text layer). Anything else stays `needs_review` and is kept out of CBT rather than shown as broken source. A small gold set (one quiz, one end term, one comprehension, one NAT) is the gate for milestone 1.

**Comprehension boundaries.** A “passage” followed by “Q4–Q6 use the passage above” becomes one `passages[]` entry and child links. If the split is ambiguous, the paper is `needs_review`, not a guessed parent.

**Keys and solutions.** Many of these PDFs are question papers only. Score coverage will be partial on day one. The results screen must say “keyed 12 / 20” instead of pretending the rest are correct. Worked solutions are overlays a human marks `reviewed`. An unchecked generated solution is not a feature.

**NAT traps.** Integer vs one-decimal keys (`2` vs `2.0`) compare equal. Fractions are exact rationals. Scientific notation is rejected in v1. Empty, `-`, and `/` alone do not count as an answer.

**Static export.** Paper JSON is a file under `public/pyq`, fetched with `basePath`. No server action, no runtime PDF parse. A new paper ships only when the CLI has run and the site is rebuilt, same as every other file in `data/`.

**Timer vs persistence.** The timer store writes `remainingMs` into the attempt record at most every 5s and on pause, hide, and submit. A refresh restores the question, the responses, and the remaining time. Submit is idempotent in `localStorage` so a double click cannot grade twice.

**Theme.** The exam uses the existing `companion-theme` (dark / light / paper / pink), not a second toggle. Palette green and orange use `--good` and `--amber`. Review purple is a new `--review` token so it does not collide with `--accent`.

## Out of scope until you ask

OPPE coding runners, accounts syncing attempts to Supabase, OCR, and auto-written solutions.

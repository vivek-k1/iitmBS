"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Search } from "lucide-react";
import { MistakesCard, MixCard, QuestionSearch, useMistakeCount } from "./practice-tools";
import { useCompanion } from "@/components/companion-provider";
import { syncPyq } from "@/lib/pyq/sync";
import { PageHeading } from "@/components/page-heading";
import { indexText, matchesQuery } from "@/lib/search";
import { byNewest, ExamChoices, examsOf, PaperList, usePyqCatalog } from "./paper-list";
import { WeekList } from "./week-list";
import { newsUnseen, WhatsNew } from "./whats-new";
import { PyqLeaderboard } from "./leaderboard";
import { loadWeeks, readyWeeks, type CourseWeeks } from "@/lib/pyq/weeks";
import type { CatalogPaper } from "@/lib/pyq/types";

export type PracticeLink = { label: string; url: string; desc?: string; auth?: string };
/** `weeks`: the past questions of this course are sorted into weeks. */
export type PracticeCourse = { code: string; stem: string; name: string; weeks: boolean; links: PracticeLink[]; notes?: PracticeNotes };
/** Interactive notes of the course, and the weeks that have a chapter of their own. */
export type PracticeNotes = { slug: string; weeks: string[]; cheats?: string[] };
export type PracticeLevel = { id: string; label: string; codes: string[] };

const TABS = [["papers", "Papers"], ["weekwise", "Week wise"], ["mistakes", "My mistakes"], ["search", "Search"]] as const;
type Tab = (typeof TABS)[number][0];
const RECENT = "iitmbs-pyq-courses";
/** Used by "What's new" when no course has been opened yet; it has week wise questions and solutions. */
const EXAMPLE = "CS3002";

const DESCRIPTION = "Past papers and week wise questions, with answer keys, hints and solutions.";

function readRecent(): string[] {
  try { const list = JSON.parse(localStorage.getItem(RECENT) || "[]"); return Array.isArray(list) ? list.filter((item) => typeof item === "string") : []; } catch { return []; }
}

/** The address keeps the course and what is open, so Back, Reload and shared links return to the same place. */
function writeUrl(code: string, tab: Tab, exam: string) {
  const params = new URLSearchParams(window.location.search);
  const view = !code ? "" : tab === "papers" ? exam : tab;
  if (code) params.set("code", code); else params.delete("code");
  if (view) params.set("exam", view); else params.delete("exam");
  const query = params.toString();
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
}

export function PracticeLibrary({ courses, levels }: { courses: Record<string, PracticeCourse>; levels: PracticeLevel[] }) {
  const [catalogRetry, setCatalogRetry] = useState(0);
  const catalog = usePyqCatalog(catalogRetry);
  const papers = catalog || null;
  const { client, user } = useCompanion();
  useEffect(() => { void syncPyq(client, user?.id); }, [client, user?.id]);
  const [code, setCode] = useState("");
  const [tab, setTab] = useState<Tab>("papers");
  const [exam, setExam] = useState("");
  const [ready, setReady] = useState(false);
  const [news, setNews] = useState(false);

  useEffect(() => {
    if (!papers || ready) return;
    const params = new URLSearchParams(window.location.search);
    const requested = (params.get("code") || "").toUpperCase();
    if (courses[requested]) {
      const wanted = params.get("exam") || "";
      setCode(requested);
      if (TABS.some(([id]) => id === wanted)) setTab(wanted as Tab);
      else if (papers.some((paper) => paper.code === requested && paper.examType === wanted)) setExam(wanted);
    } else if (newsUnseen()) setNews(true); // A link to one course goes straight to it.
    setReady(true);
  }, [papers, courses, ready]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    (papers || []).forEach((paper) => { map[paper.code] = (map[paper.code] || 0) + 1; });
    return map;
  }, [papers]);
  const subject = code ? courses[code] : undefined;
  const coursePapers = useMemo(() => (papers || []).filter((paper) => paper.code === code), [papers, code]);
  const exams = useMemo(() => examsOf(coursePapers), [coursePapers]);
  // One exam is always open, so a course shows its papers at once.
  const chosen = exams.includes(exam) ? exam : exams[0] || "";
  const visible = useMemo(() => coursePapers.filter((paper) => paper.examType === chosen).sort(byNewest), [coursePapers, chosen]);
  const keyedCount = visible.reduce((count, paper) => count + (paper.parseStatus === "ok" ? (paper.keyedCount ?? 0) : 0), 0);
  const mistakes = useMistakeCount(code);

  useEffect(() => { if (ready) writeUrl(code, tab, chosen); }, [ready, code, tab, chosen]);

  const newsCourse = [code, ...(news ? readRecent() : []), EXAMPLE].find((item) => courses[item]?.weeks) || EXAMPLE;
  const newsPapers = (papers || []).filter((paper) => paper.code === newsCourse && paper.parseStatus === "ok").sort(byNewest);
  const newsPaper = (newsPapers.find((paper) => (paper.solutionCount || 0) >= (paper.questionCount || 1)) || newsPapers[0])?.id || "";
  const heading = (
    <div className="flex items-start justify-between gap-3">
      <PageHeading title="PYQ practice" description={DESCRIPTION} />
      <button type="button" className="mt-1 min-h-10 shrink-0 rounded-full border border-line bg-surface px-3.5 text-sm text-accent hover:bg-hover" onClick={() => setNews(true)}>What’s new</button>
      <WhatsNew open={news} paperId={newsPaper} onClose={() => setNews(false)} onWeeks={() => { setNews(false); openCourse(newsCourse); setTab("weekwise"); }} />
    </div>
  );

  function openCourse(next: string) {
    try { localStorage.setItem(RECENT, JSON.stringify([next, ...readRecent().filter((item) => item !== next)].slice(0, 6))); } catch { /* Recent courses are only a shortcut. */ }
    window.dispatchEvent(new CustomEvent("companion-course-open", { detail: next })); // Counts as a view of the course.
    setCode(next);
    setTab("papers");
    setExam("");
    window.scrollTo({ top: 0 });
  }

  if (!papers) {
    return (
      <div>
        <PageHeading title="PYQ practice" description={DESCRIPTION} />
        {catalog === false ? (
          <div className="panel mt-3 flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
            <p role="status" className="text-muted">Couldn’t load the paper catalogue.</p>
            <button type="button" className="min-h-11 rounded-full border border-line px-3 text-accent hover:bg-hover" onClick={() => setCatalogRetry((current) => current + 1)}>Retry catalogue</button>
          </div>
        ) : <p className="mt-3 text-sm text-muted">Loading papers…</p>}
      </div>
    );
  }

  if (!subject) {
    return (
      <div>
        {heading}
        <CoursePicker courses={courses} levels={levels} counts={counts} onOpen={openCourse} />
      </div>
    );
  }

  return (
    <div>
      {heading}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <button type="button" className="-ml-1 inline-flex min-h-10 items-center gap-0.5 pr-1 text-sm text-accent hover:underline" onClick={() => { setCode(""); setTab("papers"); setExam(""); }}><ChevronLeft aria-hidden="true" className="size-4" />All courses</button>
        <h2 className="min-w-0 font-sans text-lg font-semibold leading-snug text-ink"><span className="mono mr-2 text-sm font-normal text-accent">{subject.code}</span>{subject.name}</h2>
      </div>
      <div role="tablist" aria-label="Ways to practise" className="mt-2 flex overflow-x-auto border-b border-line" onKeyDown={(event) => {
        const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        event.preventDefault();
        const next = TABS[(TABS.findIndex(([id]) => id === tab) + step + TABS.length) % TABS.length][0];
        setTab(next);
        document.getElementById(`pyq-tab-${next}`)?.focus();
      }}>
        {TABS.map(([id, label]) => (
          <button key={id} id={`pyq-tab-${id}`} type="button" role="tab" aria-selected={tab === id} aria-controls="pyq-panel" tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}
            className={`-mb-px min-h-11 flex-1 whitespace-nowrap border-b-2 px-2 text-sm sm:flex-none sm:px-4 ${tab === id ? "border-accent font-medium text-ink" : "border-transparent text-muted hover:text-ink"}`}>
            {label}{id === "mistakes" && mistakes > 0 && <span className="ml-1.5 rounded-full bg-accent/15 px-1.5 text-xs tabular-nums text-accent">{mistakes}</span>}
          </button>
        ))}
      </div>
      <div id="pyq-panel" role="tabpanel" aria-labelledby={`pyq-tab-${tab}`} className="mt-4">
        {!coursePapers.length ? (
          <div className="panel px-4 py-3">
            <p className="font-medium">No practice papers for {subject.code} yet</p>
            <p className="mt-1 text-sm text-muted">{subject.links.length ? "Use the past paper sources below until papers are added here." : "No past papers have been added for this course yet."}</p>
          </div>
        ) : tab === "papers" ? (
          <>
            {exams.length > 1 && <ExamChoices exams={exams} value={chosen} onChange={setExam} />}
            <PyqLeaderboard code={subject.code} user={user} />
            <div className="mt-3"><PaperList papers={visible} /></div>
            <MixCard code={subject.code} exam={chosen} keyedCount={keyedCount} />
          </>
        ) : tab === "weekwise" ? <WeekPanel course={subject} papers={coursePapers} onPapers={() => setTab("papers")} />
          : tab === "mistakes" ? <MistakesCard code={subject.code} count={mistakes} />
          : <QuestionSearch code={subject.code} papers={coursePapers} />}
      </div>
      {(tab === "papers" || !coursePapers.length) && <CourseLinks course={subject} />}
    </div>
  );
}

function WeekPanel({ course, papers, onPapers }: { course: PracticeCourse; papers: CatalogPaper[]; onPapers: () => void }) {
  const [data, setData] = useState<CourseWeeks | null | undefined>(course.weeks ? undefined : null);
  useEffect(() => {
    if (!course.weeks) { setData(null); return; }
    let live = true;
    setData(undefined);
    void loadWeeks(course.code).then((weeks) => { if (live) setData(weeks && readyWeeks(weeks, new Set(papers.filter((paper) => paper.parseStatus === "ok").map((paper) => paper.id)))); });
    return () => { live = false; };
  }, [course.code, course.weeks, papers]);
  if (data === undefined) return <p className="text-sm text-muted">Loading weeks…</p>;
  if (!data) {
    return (
      <div className="panel flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
        <p className="min-w-0 flex-1 text-muted">Questions of {course.code} are not sorted into weeks yet. Its full papers are ready.</p>
        <button type="button" className="min-h-11 rounded-full border border-line px-4 text-accent hover:bg-hover" onClick={onPapers}>Open papers</button>
      </div>
    );
  }
  return (
    <>
      <p className="mb-3 text-sm text-muted">Questions from past papers, sorted into weeks by topic.</p>
      <WeekList code={course.code} data={data} notes={course.notes} />
    </>
  );
}

/** Finds a course by name, code or level. Courses of this term and the last ones opened come first. */
function CoursePicker({ courses, levels, counts, onOpen }: { courses: Record<string, PracticeCourse>; levels: PracticeLevel[]; counts: Record<string, number>; onOpen: (code: string) => void }) {
  const { enrollments } = useCompanion();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState(levels[0]?.id || "");
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => { setRecent(readRecent()); }, []);
  const asked = query.trim();
  const mine = [...new Set([...recent, ...enrollments])].filter((code) => courses[code]).slice(0, 8);
  const found = asked
    ? Object.values(courses).filter((course) => matchesQuery(asked, indexText(`${course.code} ${course.name}`)) || course.code.toLowerCase().includes(asked.toLowerCase().replace(/\s+/g, "")))
      .sort((a, b) => Number(!!counts[b.code]) - Number(!!counts[a.code]) || a.code.localeCompare(b.code))
    : (levels.find((item) => item.id === level)?.codes || []).map((code) => courses[code]).filter(Boolean);
  return (
    <>
      <form role="search" className="relative" onSubmit={(event) => { event.preventDefault(); if (asked && found[0]) onOpen(found[0].code); }}>
        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Find a course" placeholder="Find your course: DBMS, CS2001"
          className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-base outline-none focus:border-accent" />
      </form>
      {!asked && mine.length > 0 && (
        <section aria-labelledby="pyq-mine" className="mt-5">
          <h2 id="pyq-mine" className="font-sans text-base font-semibold text-heading">Your courses</h2>
          <CourseGrid list={mine.map((code) => courses[code])} counts={counts} onOpen={onOpen} />
        </section>
      )}
      <section aria-label={asked ? "Matching courses" : "All courses"} className="mt-5">
        {asked ? <h2 role="status" className="font-sans text-base font-semibold text-heading">{found.length ? `${found.length} ${found.length === 1 ? "course" : "courses"}` : `No course matches “${asked}”`}</h2> : (
          <div role="group" aria-label="Level" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {levels.map((item) => (
              <button key={item.id} type="button" aria-pressed={level === item.id} onClick={() => setLevel(item.id)}
                className={`min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm ${level === item.id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:bg-hover"}`}>{item.label}</button>
            ))}
          </div>
        )}
        <CourseGrid list={found} counts={counts} onOpen={onOpen} />
      </section>
    </>
  );
}

function CourseGrid({ list, counts, onOpen }: { list: PracticeCourse[]; counts: Record<string, number>; onOpen: (code: string) => void }) {
  return (
    <ul className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((course) => (
        <li key={course.code}>
          <button type="button" onClick={() => onOpen(course.code)} className="flex h-full min-h-14 w-full flex-col rounded-2xl border border-line bg-surface px-3.5 py-2.5 text-left hover:border-accent hover:bg-hover">
            <span className="text-sm font-medium leading-snug text-ink">{course.name}</span>
            <span className="mt-0.5 text-xs text-muted"><span className="mono text-accent">{course.code}</span> · {counts[course.code] ? `${counts[course.code]} ${counts[course.code] === 1 ? "paper" : "papers"}${course.weeks ? " · Week wise" : ""}` : "no papers yet"}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function CourseLinks({ course }: { course: PracticeCourse }) {
  return (
    <section aria-labelledby="pyq-links" className="mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="pyq-links" className="font-sans text-base font-semibold text-heading">{course.links.length ? "Past paper sources" : "Course page"}</h2>
        <Link href={`/courses/${course.stem}${course.links.length ? "#pyq" : ""}`} className="-my-1.5 inline-block py-1.5 text-sm text-accent hover:underline">{course.code} course page</Link>
      </div>
      {course.links.length > 0 && (
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {course.links.map((link) => (
            <li key={link.url + link.label}>
              <a href={link.url} data-iitm={link.auth === "iitm" ? link.label : undefined} target="_blank" rel="noreferrer" className="flex h-full flex-col rounded-xl border border-line bg-surface px-3 py-2.5 hover:border-accent hover:bg-hover">
                <span className="text-sm font-medium text-ink [overflow-wrap:anywhere]">{link.label}</span>
                {link.desc && <span className="mt-0.5 text-xs leading-relaxed text-muted">{link.desc}</span>}
                {link.auth === "iitm" && <span className="mt-1 text-xs text-muted">IITM login required</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

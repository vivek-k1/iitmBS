"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShieldAlert } from "lucide-react";
import { browserClient } from "@/lib/supabase";
import { decodeText } from "@/lib/utils";
import { indexText, lectureMatches, matchesQuery, norm } from "@/lib/search";
import { useCompanion } from "./companion-provider";
import { ContinuePaper, LandingFeatures, type PyqFacts } from "./landing-features";
import { ResourceStatus, ResourceStatusProvider } from "./resource-status";
import { TermSource } from "./page-heading";
import type { CatalogSection, CourseSummary, SearchCourse } from "@/lib/types";
import { slugOf } from "@/lib/lectures";
import { assessmentLabel, assessmentToday, nextAssessment, shortDate, type Assessment, type TermDates } from "@/lib/assessments";

type KeyRow = { key: string; slug: string };
type NptelMatch = { id: string; name: string; section: string };
type SearchMatch = { href: string; label: string; title: string };

const FALLBACK_POPULAR = ["MA1001", "CS2005", "CS3004", "CS2001", "CS3001", "CS2003"];
const CONTACT_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdX2H4IgPnHLTVCncz1sYagxH-wsTl_axfAa_Iz6HI0giW_1g/viewform";

const LEVELS = [
  { id: "foundation", label: "Foundation", ids: ["foundation"], line: "The opening courses: mathematics, programming, statistics, and English." },
  { id: "diploma", label: "Diploma", ids: ["diploma-p", "diploma-ds"], line: "Programming and data science, including the labs and the track you pick." },
  { id: "degree", label: "Degree", ids: ["bsc"], line: "The BSc core: software, testing, deep learning, and professional growth." },
  { id: "electives", label: "Electives", ids: ["bs", "pgd"], line: "BS electives and the PG diploma in AI & ML, in the same groups as the catalogue." },
];

const TOOLS = [
  { href: "/tools/calculator", title: "Grade calculator", text: "Check a score against the level rules before the quiz window closes." },
  { href: "/tools/planner", title: "Degree planner", text: "Lay credits across terms and see what the degree still asks for." },
  { href: "/tools/nptel", title: "NPTEL guide", text: "Match an NPTEL course to the degree and read how the credit works." },
];

function HeroAtmosphere() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="landing-orb landing-orb-a" />
      <div className="landing-orb landing-orb-b" />
      <div className="landing-orb landing-orb-c" />
    </div>
  );
}

function useGlow(ref: { current: HTMLElement | null }) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    const move = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${event.clientX - box.left}px`);
      el.style.setProperty("--gy", `${event.clientY - box.top}px`);
      el.style.setProperty("--glow", "1");
    };
    const leave = () => el.style.setProperty("--glow", "0");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref]);
}

function LandingSearch({ summaries, pyqCodes }: { summaries: CourseSummary[]; pyqCodes: string[] }) {
  const router = useRouter();
  const box = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [popup, setPopup] = useState({ above: false, height: 320 });
  const [index, setIndex] = useState<SearchCourse[] | null>(null);
  const [nptel, setNptel] = useState<NptelMatch[] | null>(null);
  const [popular, setPopular] = useState<string[]>(FALLBACK_POPULAR);
  const byCode = useMemo(() => {
    const map: Record<string, CourseSummary> = {};
    summaries.forEach((s) => { map[s.code] = s; });
    return map;
  }, [summaries]);

  useEffect(() => {
    const onStats = (event: Event) => {
      const rows = (event as CustomEvent<{ popular?: { code: string }[] }>).detail?.popular;
      if (rows?.length) setPopular(rows.map((row) => row.code).filter((code) => byCode[code]).slice(0, 6));
    };
    window.addEventListener("companion-traffic", onStats);
    return () => window.removeEventListener("companion-traffic", onStats);
  }, [byCode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && tag !== "INPUT" && tag !== "TEXTAREA" && !(e.target as HTMLElement)?.isContentEditable && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        box.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const expanded = open && norm(q).length >= 2;
  useEffect(() => {
    if (!expanded) return;
    const position = () => {
      const field = box.current?.getBoundingClientRect();
      if (!field) return;
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? window.innerHeight);
      const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? top;
      const above = field.top - Math.max(top, header) - 16;
      const below = bottom - field.bottom - 16;
      const flip = below < 160 && above > below;
      setPopup({ above: flip, height: Math.max(0, Math.min(320, flip ? above : below)) });
    };
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, { passive: true });
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
      window.visualViewport?.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("scroll", position);
    };
  }, [expanded]);

  useEffect(() => {
    if (index || norm(q).length < 2) return;
    import("../../data/search-index.json").then((mod) => setIndex(mod.default as SearchCourse[])).catch(() => setIndex([]));
    import("../../data/nptel.json").then(({ default: data }) => {
      setNptel(data.sections.flatMap((section) => section.courses.map(({ id, name }) => ({ id, name, section: section.id }))));
    }).catch(() => setNptel([]));
  }, [q, index]);

  const matches = useMemo(() => {
    if (norm(q).length < 2) return [] as SearchMatch[];
    const courses = summaries.filter((course) => matchesQuery(q, indexText(`${course.code} ${course.title}`))).slice(0, 3)
      .flatMap((course) => [
        { href: `/courses/${course.stem}`, title: course.title, label: course.code },
        ...(pyqCodes.includes(course.code) ? [{ href: `/practice/?code=${course.code}`, title: `${course.title}: past papers`, label: `${course.code} PYQ` }] : []),
      ]);
    const lectures = lectureMatches(q, index || []);
    const external = (nptel || []).filter((course) => matchesQuery(q, indexText(`${course.id} ${course.name}`))).slice(0, 3)
      .map((course) => ({
        href: `/tools/nptel?${new URLSearchParams({ q: course.id, section: course.section })}`,
        title: course.name,
        label: "NPTEL",
      }));
    return [...courses, ...lectures, ...external].slice(0, 8);
  }, [index, nptel, q, summaries, pyqCodes]);

  const pick = matches.length ? Math.min(active, matches.length - 1) : 0;

  return (
    <div className="landing-rise relative z-20 mt-4 w-full max-w-2xl lg:mt-6" style={{ animationDelay: "180ms" }}>
      <form onSubmit={(e) => { e.preventDefault(); if (expanded && matches[pick]) { setOpen(false); router.push(matches[pick].href); } }} className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
        <Search className="pointer-events-none absolute left-5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          ref={box}
          value={q}
          onChange={(e) => { setQ(e.target.value); setActive(0); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if ((e.key === "ArrowDown" || e.key === "ArrowUp") && matches.length) {
              e.preventDefault();
              const next = !expanded
                ? (e.key === "ArrowDown" ? 0 : matches.length - 1)
                : (pick + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
              setActive(next);
              setOpen(true);
              requestAnimationFrame(() => { document.getElementById(`landing-search-option-${next}`)?.scrollIntoView({ block: "nearest" }); });
            }
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Try DBMS or binary search"
          aria-label="Search courses, lectures and NPTEL"
          aria-expanded={expanded}
          aria-controls={expanded ? "landing-search-results" : undefined}
          aria-activedescendant={expanded && matches.length ? `landing-search-option-${pick}` : undefined}
          role="combobox"
          aria-autocomplete="list"
          className="landing-search-field w-full rounded-full pl-12 pr-5 text-base outline-none transition"
        />
        {expanded && (
          <div id="landing-search-results" role="listbox" tabIndex={-1} aria-label="Search results" className={`absolute inset-x-0 z-30 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface shadow-[0_28px_60px_-28px_var(--shadow)] ${popup.above ? "bottom-[calc(100%+0.5rem)]" : "top-[calc(100%+0.5rem)]"}`} style={{ maxHeight: popup.height }}>
            {matches.length === 0 ? (
              <p className="px-4 py-3 text-sm text-muted">{index && nptel ? "Nothing matches that yet." : "Loading the catalogue…"}</p>
            ) : matches.map((hit, i) => (
              <Link
                key={hit.href + hit.title}
                id={`landing-search-option-${i}`}
                href={hit.href}
                role="option"
                aria-selected={i === pick}
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setOpen(false)}
                className={`flex flex-col gap-0.5 px-4 py-2 text-sm hover:bg-hover sm:flex-row sm:items-baseline sm:gap-3 sm:py-3 ${i === pick ? "bg-hover" : ""}`}
              >
                <span className="mono shrink-0 break-words text-[11px] text-accent sm:w-28">{hit.label}</span>
                <span className="min-w-0 flex-1 break-words text-ink">{decodeText(hit.title)}</span>
              </Link>
            ))}
          </div>
        )}
      </form>
      <p className="mt-2 hidden text-xs leading-relaxed text-muted [@media(pointer:fine)]:block">
        Press <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-sans text-xs">/</kbd> to search, arrows to move, <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-sans text-xs">Enter</kbd> to open.
      </p>
      <p className="mt-2 text-sm text-muted">
        Most opened{" "}
        {popular.map((code, i) => (
          <span key={code}>
            {i > 0 && " · "}
            <Link href={`/courses/${byCode[code]?.stem || code.toLowerCase()}`} className="text-ink underline decoration-line underline-offset-4 hover:text-accent">{code}</Link>
          </span>
        ))}
      </p>
    </div>
  );
}

function DateStage({ dates }: { dates: TermDates }) {
  const today = assessmentToday();
  const upcoming = dates.items.filter((item) => (item.end || item.date) >= today);
  const list = (upcoming.length ? upcoming : dates.items).slice(0, 5);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const safe = list.length ? i % list.length : 0;
  const current = list[safe];

  useEffect(() => {
    if (paused || list.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % list.length), 5200);
    return () => window.clearInterval(id);
  }, [paused, list.length]);

  if (!current) return null;
  const [day, month] = shortDate(current.date).split(" ");
  return (
    <div
      className="landing-rise landing-date relative w-full min-w-0 overflow-hidden rounded-[24px] p-4 sm:p-6 lg:max-w-[25rem] lg:justify-self-end"
      style={{ animationDelay: "280ms" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="mono text-[11px] uppercase tracking-[0.12em] text-muted">Coming up · {dates.term}</p>
        {list.length > 1 && (
          <div className="flex shrink-0 gap-1.5">
            <button type="button" aria-label="Previous date" className="min-h-8 rounded-full border border-line bg-surface/80 px-2.5 text-xs text-muted hover:text-ink" onClick={() => setI((n) => (n - 1 + list.length) % list.length)}>Prev</button>
            <button type="button" aria-label="Next date" className="min-h-8 rounded-full border border-line bg-surface/80 px-2.5 text-xs text-muted hover:text-ink" onClick={() => setI((n) => (n + 1) % list.length)}>Next</button>
          </div>
        )}
      </div>
      <div key={current.date + current.title} className="landing-swap mt-4 flex min-h-20 items-center gap-3 sm:gap-4">
        <div className="w-16 shrink-0 text-center sm:w-20">
          <p className="font-serif text-[clamp(2.5rem,4.2vw,3.75rem)] leading-none tracking-tight text-heading">{day}</p>
          <p className="mono mt-1 text-xs tracking-[0.14em] text-accent">{month}</p>
        </div>
        <p className="min-w-0 text-balance border-l border-line/80 pl-3 text-base leading-snug text-ink sm:pl-4">{current.title}</p>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line/80 pt-3">
        <a href="#calendar" className="text-sm text-accent">
          Full calendar
        </a>
        <span className="flex gap-1.5" aria-hidden>
          {list.map((item, n) => (
            <button key={item.date + item.title} type="button" tabIndex={-1} aria-label={item.title} onClick={() => setI(n)} className={`h-1.5 rounded-full transition-all ${n === safe ? "w-6 bg-accent" : "w-1.5 bg-line"}`} />
          ))}
        </span>
      </div>
    </div>
  );
}

function CourseRibbons({ courses }: { courses: CourseSummary[] }) {
  const unique = [...new Map(courses.map((course) => [course.code, course])).values()];
  const count = Math.min(26, unique.length);
  if (count === 0) return null;

  const sampled = Array.from({ length: count }, (_, index) => unique[Math.floor(index * unique.length / count)]);
  const rows = [
    sampled.filter((_, index) => index % 2 === 0),
    sampled.filter((_, index) => index % 2 === 1).reverse(),
  ];

  return (
    <nav aria-label="Featured courses" className="divide-y divide-line border-b border-line bg-surface/80">
      {rows.filter((row) => row.length).map((row, index) => (
        <div key={index} className="marquee">
          <div className={`marquee-track${index === 1 ? " reverse" : ""}`}>
            {[false, true].map((repeat) => (
              <div key={String(repeat)} className={repeat ? "marquee-copy" : "flex"} aria-hidden={repeat || undefined}>
                {row.map((course) => (
                  <Link key={course.code} href={`/courses/${course.stem}`} tabIndex={repeat ? -1 : undefined}
                    className="group flex items-baseline gap-2.5 whitespace-nowrap rounded-full px-5 py-2.5 hover:bg-hover">
                    <span className="mono text-xs text-accent">{course.code}</span>
                    <span className="text-sm text-ink group-hover:text-accent">{decodeText(course.title)}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function ShareBand() {
  const { user } = useCompanion();
  const [email, setEmail] = useState("");
  useEffect(() => {
    setEmail("");
    if (!user) return;
    let live = true;
    browserClient()?.functions.invoke("contact-email").then((res) => {
      const address = (res.data as { email?: string } | null)?.email;
      if (live && !res.error && typeof address === "string" && address) setEmail(address);
    }).catch(() => { /* contact form stays available */ });
    return () => { live = false; };
  }, [user]);
  return (
    <section className="panel flex flex-wrap items-center justify-between gap-4 px-6 py-5">
      <div className="min-w-0 max-w-xl">
        <h2 className="text-xl">Share a resource or report an issue</h2>
        <p className="mt-1 text-sm text-muted">Notes, previous year papers, playlists or any link that helped you. A wrong date or a dead link is just as welcome.</p>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <a href="https://discourse.onlinedegree.iitm.ac.in/u/vikash/" target="_blank" rel="noreferrer" className="rounded-full bg-accent px-4 py-2" style={{ color: "var(--on-accent)" }}>Message on Discourse</a>
        <a href={CONTACT_FORM} target="_blank" rel="noreferrer" className="rounded-full border border-line px-4 py-2 hover:bg-hover">Contact form</a>
        {email && <a href={`mailto:${email}`} className="rounded-full border border-line px-4 py-2 hover:bg-hover">Email me</a>}
      </div>
    </section>
  );
}

export function LandingHome({
  summaries,
  lectures,
  dates,
  assessments,
  resources,
  catalog,
  pyq,
}: {
  summaries: CourseSummary[];
  lectures: { code: string; keys: string[]; watchable: number[]; hasPyqs: boolean }[];
  dates: TermDates;
  assessments: Assessment[];
  resources: { href: string; title: string; tag: string; auth?: string }[];
  catalog: CatalogSection[];
  pyq: PyqFacts;
}) {
  const { enrollments, watchedCount, isDone, ready, user, signIn, enabled } = useCompanion();
  const [level, setLevel] = useState(LEVELS[0].id);
  const hero = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  useGlow(hero);

  const byCode = useMemo(() => {
    const map: Record<string, { summary: CourseSummary; keys: KeyRow[]; hasPyqs: boolean }> = {};
    const records = new Map(lectures.map((row) => {
      const keys = row.keys.map((key) => ({ key, slug: slugOf(key) }));
      return [row.code, { keys, hasPyqs: row.hasPyqs }];
    }));
    summaries.forEach((summary) => {
      map[summary.code] = { summary, ...(records.get(summary.code) ?? { keys: [], hasPyqs: false }) };
    });
    return map;
  }, [summaries, lectures]);

  const active = enrollments.filter((code) => byCode[code]);
  const today = assessmentToday();
  const nextExam = nextAssessment(assessments, active, today);
  const examCourses = nextExam ? active.filter((code) => nextExam.codes.includes(code)) : [];
  const activeLevel = LEVELS.find((item) => item.id === level) || LEVELS[0];
  const sections = catalog.filter((section) => activeLevel.ids.includes(section.id));

  return (
    <div className="landing-shell">
      <section ref={hero} className="landing-hero landing-glow relative isolate z-10 border-b border-line">
        <HeroAtmosphere />
        <div className="landing-pad relative z-10 grid gap-6 pb-8 pt-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.7fr)] lg:items-center lg:gap-16 lg:py-16">
          <div className="flex min-w-0 flex-col items-start">
            <p className="landing-rise mono text-[11px] uppercase tracking-[0.24em] text-accent">IITMBS · IIT Madras BS</p>
            <h1 className="landing-rise mt-2.5 max-w-[23ch] text-balance text-[clamp(2rem,7.5vw,2.875rem)] font-medium leading-[1.05] tracking-[-0.03em] lg:mt-4 lg:text-[clamp(3rem,4.7vw,4.5rem)]" style={{ animationDelay: "70ms" }}>
              Practise IIT Madras BS past papers, week by week.
            </h1>
            <p className="landing-rise order-1 mt-3 max-w-xl text-base leading-relaxed text-muted lg:order-none lg:mt-5" style={{ animationDelay: "130ms" }}>
              {pyq.papers} past papers from {pyq.courses} courses with answer keys, hints and solutions. Lectures, notes, grades and your term are here too.
            </p>
            <LandingSearch summaries={summaries} pyqCodes={pyq.codes} />
            <div className="landing-rise order-2 mt-4 flex flex-wrap gap-2 lg:order-none lg:mt-6" style={{ animationDelay: "240ms" }}>
              <Link href="/practice" className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 py-2 text-sm font-medium shadow-sm transition hover:-translate-y-0.5" style={{ color: "var(--on-accent)" }}>
                Practise PYQs
              </Link>
              <Link href="/courses" className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface/90 px-4 py-2 text-sm shadow-sm transition hover:-translate-y-0.5 hover:bg-hover sm:px-5">
                Browse courses
              </Link>
              {user ? (
                <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface/90 px-4 py-2 text-sm shadow-sm transition hover:-translate-y-0.5 hover:bg-hover sm:px-5">
                  My dashboard
                </Link>
              ) : (
                <Link href="/tools/my-term" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface/90 px-4 py-2 text-sm shadow-sm transition hover:-translate-y-0.5 hover:bg-hover sm:px-5">
                  Set up my term
                </Link>
              )}
            </div>
          </div>
          <DateStage dates={dates} />
        </div>
      </section>

      <CourseRibbons courses={summaries} />

      <div className="landing-pad space-y-12 pb-2 pt-10 sm:space-y-14 sm:pt-12 lg:space-y-16 lg:pt-16">
        <ContinuePaper />
        {/* Someone who has picked courses sees them first; a new visitor sees what the site can do. */}
        {active.length === 0 && <LandingFeatures pyq={pyq} />}
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="landing-section-title">Your term on IITMBS</h2>
            {active.length > 0 && <Link href="/tools/my-term" className="text-sm text-accent">Edit my courses</Link>}
          </div>

          {ready && active.length > 0 && (
            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
              <span className="font-medium">Next assessment</span>
              {nextExam ? (
                <a href="#calendar" className="text-accent hover:underline">{assessmentLabel(nextExam)} · {examCourses.join(", ")}</a>
              ) : <span className="text-muted">None scheduled for your picks</span>}
            </div>
          )}

          {!ready ? (
            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {[0, 1, 2].map((i) => <div key={i} className="panel h-36 animate-pulse" />)}
            </div>
          ) : active.length === 0 ? (
            <div className="panel mt-5 p-4 sm:p-6">
              <h3 className="font-sans text-xl font-medium text-ink">Nothing on your desk yet.</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">Add the courses you are taking in IITMBS. If you have signed in before, Google restores the term you already saved.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/tools/my-term" className="rounded-full bg-accent px-5 py-2.5 text-sm" style={{ color: "var(--on-accent)" }}>Pick your courses</Link>
                <Link href="/courses#foundation" className="rounded-full border border-line px-5 py-2.5 text-sm">Foundation</Link>
                <Link href="/courses#diploma-p" className="rounded-full border border-line px-5 py-2.5 text-sm">Diploma</Link>
                <Link href="/courses#bsc" className="rounded-full border border-line px-5 py-2.5 text-sm">Degree</Link>
                {enabled && !user && (
                  <button type="button" onClick={signIn} className="rounded-full border border-line px-5 py-2.5 text-sm">Sign in</button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {active.map((code) => {
                const row = byCode[code];
                const done = watchedCount(code, row.keys.map((k) => k.key));
                const next = row.keys.find((lecture) => !isDone(code, lecture.key));
                const percent = row.keys.length ? Math.round((done / row.keys.length) * 100) : 0;
                return (
                  <article key={code} className="desk-card panel p-4 sm:p-5">
                    <p className="mono text-xs text-accent">{code}</p>
                    <h3 className="mt-1.5 text-xl font-medium leading-snug">
                      <Link href={`/courses/${row.summary.stem}`} className="hover:text-accent">
                        {decodeText(row.summary.title)}
                      </Link>
                    </h3>
                    <div className="mt-3 bar-track"><div className="bar-fill" style={{ width: `${percent}%` }} /></div>
                    <p className="mono mt-2 text-xs text-muted">{done} / {row.keys.length} watched · {percent}%</p>
                    <div className="mt-3 flex flex-wrap gap-4 text-sm">
                      <Link href={next ? `/courses/${row.summary.stem}#${next.slug}` : `/courses/${row.summary.stem}`} className="text-accent">Resume</Link>
                      <Link href={`/courses/${row.summary.stem}#${row.hasPyqs ? "pyq" : "resources"}`} className="text-muted hover:text-ink">{row.hasPyqs ? "PYQs" : "Resources"}</Link>
                      <Link href={`/courses/${row.summary.stem}#syllabus`} className="text-muted hover:text-ink">Syllabus</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {active.length > 0 && <LandingFeatures pyq={pyq} />}

        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="landing-section-title">Course catalogue</h2>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-accent">
              <Link href="/courses">Full catalogue</Link>
              <Link href="/courses#mtech">MTech</Link>
            </div>
          </div>
          <div
            ref={tabs}
            className="mt-5 grid grid-cols-4 border-b border-line sm:flex sm:gap-x-6"
            role="tablist"
            aria-label="Degree levels"
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
              event.preventDefault();
              const index = LEVELS.findIndex((item) => item.id === level);
              const step = event.key === "ArrowRight" ? 1 : -1;
              const next = LEVELS[(index + step + LEVELS.length) % LEVELS.length];
              setLevel(next.id);
              requestAnimationFrame(() => tabs.current?.querySelector<HTMLButtonElement>(`[data-level="${next.id}"]`)?.focus());
            }}
          >
            {LEVELS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-level={item.id}
                aria-selected={level === item.id}
                onClick={() => setLevel(item.id)}
                tabIndex={level === item.id ? 0 : -1}
                className={`-mb-px min-h-11 border-b-2 px-0.5 text-xs transition-colors sm:text-sm ${level === item.id ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div key={level} className="landing-swap">
            <p className="mt-3 max-w-2xl text-sm text-muted">{activeLevel.line}</p>
            <div className="mt-4 space-y-5">
              {sections.map((section) => (
                <div key={section.id}>
                  <Link href={`/courses#${section.id}`} className="mono text-[11px] uppercase tracking-[0.16em] text-muted hover:text-accent">{section.roman} · {section.title}</Link>
                  {section.groups.map((group) => (
                    <div key={group.title || section.id} className="mt-3">
                      {group.title && <p className="mb-2 text-sm text-muted">{group.title}</p>}
                      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                        {group.codes.map((code) => {
                          const course = byCode[code]?.summary;
                          if (!course) return null;
                          return (
                            <li key={code}>
                              <Link href={`/courses/${course.stem}`} className="course-chip panel flex min-h-11 items-center gap-2.5 px-3 py-2.5 hover:bg-hover">
                                <span className="mono w-14 shrink-0 text-xs text-accent">{course.code}</span>
                                <span className="min-w-0 flex-1 text-sm text-ink">{decodeText(course.title)}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="home-study-tools">
          <h2 id="home-study-tools" className="landing-section-title">Study tools</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            {TOOLS.map((tool) => (
              <Link key={tool.href} href={tool.href} aria-label={tool.title} className="panel group min-w-0 last:odd:max-sm:col-span-2 px-3 py-3 transition-colors hover:border-accent/40 hover:bg-hover focus-visible:border-accent/40 sm:px-5 sm:py-4">
                <span className="block font-serif text-lg leading-snug text-heading group-hover:text-accent group-focus-visible:text-accent sm:text-2xl">{tool.title}</span>
                <span className="mt-1 block max-w-xl text-xs leading-relaxed text-muted sm:text-sm">{tool.text}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="text-2xl">Useful resources</h2>
            <Link href="/about/links" className="text-sm text-accent">All important links</Link>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <ResourceStatusProvider urls={resources.map((resource) => resource.href)}>
              {resources.map(({ href, title, tag, auth }) => (
                <a key={href} href={href} target="_blank" rel="noreferrer" className="rounded-xl border border-line px-3 py-2.5 hover:bg-hover">
                  <span className="block text-sm font-medium text-ink">{title}</span>
                  <span className="block text-xs text-muted">{tag}</span>
                  <ResourceStatus url={href} auth={auth} />
                </a>
              ))}
            </ResourceStatusProvider>
          </div>
        </section>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <section id="calendar" aria-labelledby="home-calendar-title" className="panel scroll-mt-24 overflow-hidden">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line bg-hover/50 px-4 py-3 sm:px-5">
              <h2 id="home-calendar-title" className="text-2xl">Calendar</h2>
              <TermSource term={dates.term} href={dates.source} label="IITM academic calendar" />
            </div>
            <ul className="divide-y divide-line px-4 py-1 sm:px-5">
              {dates.items.filter((item) => (item.end || item.date) >= today).slice(0, 8).map((item) => (
                <li key={item.date + item.title} className="grid grid-cols-[4.25rem_minmax(0,1fr)] items-center gap-2.5 py-2 text-sm text-ink sm:gap-3">
                  <time dateTime={item.date} className="mono w-fit whitespace-nowrap rounded-md bg-hover px-2 py-1 text-xs text-muted">{shortDate(item.date)}</time>
                  <span className="min-w-0">{item.title}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="home-scam-title" className="panel border-accent/20 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="shrink-0 rounded-lg bg-accent/10 p-2 text-accent"><ShieldAlert aria-hidden="true" className="h-5 w-5" /></span>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wide text-muted">Stay safe</p>
                <h2 id="home-scam-title" className="mt-0.5 text-xl leading-snug sm:text-2xl">Internship and course scams</h2>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">Mails offering paid internships, &ldquo;mandatory&rdquo; certifications or registration fees keep reaching students. IITM never asks you to pay a third party.</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm leading-relaxed marker:text-accent">
              <li>Never pay or share OTPs, ID documents or passwords.</li>
              <li>Check the sender&rsquo;s real address before you reply.</li>
              <li>Already paid? Call the cyber crime helpline 1930.</li>
            </ul>
            <Link href="/scam-alert" className="mt-4 inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm font-medium text-accent hover:border-accent/40 hover:bg-hover">Read the scam alert</Link>
          </section>
        </div>

        <ShareBand />
      </div>
    </div>
  );
}

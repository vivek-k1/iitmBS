"use client";

import { CoursePracticePapers } from "@/components/pyq/paper-list";
import { PyqLeaderboard } from "@/components/pyq/leaderboard";
import Link from "next/link";
import { SiteLink } from "@/components/site-link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FileText, Folder, Globe, Search, Video } from "lucide-react";
import { Footer } from "./site-chrome";
import { CourseReviews } from "./course-reviews";
import { AiExplain } from "./ai-explain";
import { CourseNotesCard } from "./notes/course-notes";
import { noteUrl } from "./notes/use-last-read";
import { assessmentToday, shortDate, shortRange } from "@/lib/assessments";
import { groupTabs, isPyq, resourceKind } from "@/lib/badges";
import { TermSource } from "./page-heading";
import { ResourceStatus } from "./resource-status";
import { lectureRecords } from "@/lib/lectures";
import { browserClient } from "@/lib/supabase";
import { decodeText } from "@/lib/utils";
import { useCompanion } from "./companion-provider";
import type { NoteSet } from "@/lib/notes";
import type { Course, ExtraTab, Resource } from "@/lib/types";

type Cal = { held?: boolean; weeks?: string; mode?: string } | undefined;

function Icon({ url }: { url: string }) {
  const kind = resourceKind(url);
  const cls = "mt-0.5 h-4 w-4 shrink-0 text-muted";
  if (kind === "video") return <Video className={cls} />;
  if (kind === "pdf") return <FileText className={cls} />;
  if (kind === "drive") return <Folder className={cls} />;
  return <Globe className={cls} />;
}

const CONTACT_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdX2H4IgPnHLTVCncz1sYagxH-wsTl_axfAa_Iz6HI0giW_1g/viewform";

function Stars({ value, label, onRate }: { value: number; label: string; onRate: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const show = hover || value;
  return (
    <span role="group" aria-label={label} className="inline-flex" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-label={`${n} ${n === 1 ? "star" : "stars"}`} title={`Rate ${n}`} onMouseEnter={() => setHover(n)} onClick={() => onRate(n)} className={`-my-1.5 px-1 py-1.5 text-base leading-none ${n <= show ? "text-accent" : "text-muted"}`}>★</button>
      ))}
    </span>
  );
}

function ratingLine(avg: number | null | undefined, count: number | undefined, signedIn: boolean) {
  if (count) return `${avg} · ${count} ${count === 1 ? "rating" : "ratings"}`;
  return signedIn ? "Rate this" : "Sign in to rate";
}

function ResourceCard({ resource, signedIn, mine, avg, count, onRate }: {
  resource: Resource; signedIn: boolean; mine?: number; avg?: number | null; count?: number; onRate: (stars: number) => void;
}) {
  return (
    <div className="panel relative flex flex-col p-4 transition-colors hover:border-accent hover:bg-hover">
      <div className="flex items-start gap-2.5">
        <Icon url={resource.url} />
        <div className="min-w-0 flex-1">
          <a href={resource.url} data-iitm={resource.auth === "iitm" ? resource.label : undefined} target="_blank" rel="noreferrer" className="text-sm font-medium text-ink after:absolute after:inset-0 after:rounded-[18px] after:content-['']">{resource.label}</a>
          {resource.desc && <p className="mt-1 text-xs leading-5 text-muted">{resource.desc}</p>}
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3">
        <span className="relative z-10 flex items-center gap-1.5">
          <Stars value={mine || 0} label="Rate this resource from 1 to 5" onRate={onRate} />
          <span className="text-[11px] text-muted">{ratingLine(avg, count, signedIn)}</span>
        </span>
        <span className="ml-auto flex flex-wrap items-center gap-2 text-[11px] text-muted">
          <ResourceStatus url={resource.url} auth={resource.auth} />
          {resource.by && (resource.by_url ? <a href={resource.by_url} className="relative z-10 -my-1.5 inline-block py-1.5 hover:text-ink hover:underline" target="_blank" rel="noreferrer">by {resource.by}</a> : <span>by {resource.by}</span>)}
        </span>
      </div>
    </div>
  );
}

export function CourseHub({ course, calendar, termName, examDates, oppes = [], examSource, hasGrading, gradingDoc = "", notes = null }: {
  course: Course;
  calendar: { quiz1?: Cal; quiz2?: Cal; endterm?: Cal } | null;
  termName: string;
  examDates?: Record<string, string>;
  oppes?: { date: string; end?: string; label: string }[];
  examSource: string;
  hasGrading: boolean;
  gradingDoc?: string;
  notes?: NoteSet | null;
}) {
  const flat = useMemo(() => lectureRecords(course.weeks_data), [course]);
  const { isDone, toggle, setMany, watchedCount, remember, lastKey, user, signIn, enabled, enrollments, setEnrollments, ready } = useCompanion();
  const isEnrolled = enrollments.includes(course.code);
  const keys = flat.map((row) => row.key);
  const done = watchedCount(course.code, keys);
  const [tab, setTab] = useState(course.hide_lectures ? "website" : "overview");
  const [filter, setFilter] = useState("");
  const [unwatched, setUnwatched] = useState(false);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [active, setActive] = useState<number | null>(null);
  const [watching, setWatching] = useState(false);
  const lectureRef = useRef<HTMLDivElement | null>(null);
  const lectureListRef = useRef<HTMLElement | null>(null);
  const [lectureListOpen, setLectureListOpen] = useState(false);
  const [group, setGroup] = useState("All");
  const [scores, setScores] = useState<Record<string, { rating_avg: number | null; rating_count: number; my_stars: number | null }>>({});
  const [courseStars, setCourseStars] = useState<{ avg: number | null; count: number; mine: number | null; views: number | null }>({ avg: null, count: 0, mine: null, views: null });
  const [scamHidden, setScamHidden] = useState(true);
  const [suggest, setSuggest] = useState<"new_resource" | "broken_link" | null>(null);
  const [msg, setMsg] = useState("");

  // Set in the browser: the page is built once and read on later days.
  const [today, setToday] = useState("");
  useEffect(() => setToday(assessmentToday()), []);

  useEffect(() => {
    try { setScamHidden(localStorage.getItem("companion-scam-dismiss") === "1"); } catch { setScamHidden(false); }
  }, []);

  useEffect(() => {
    const apply = () => {
      setWatching(false);
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash || hash === "overview") { setTab("overview"); return; }
      if (hash === "resources") { setTab("resources"); return; }
      if (hash === "syllabus") { setTab("syllabus"); return; }
      if (hash === "reviews") { setTab("reviews"); return; }
      if (hash === "pyq") { setTab("pyq"); return; }
      if (hash === "problems") { setTab("problems"); return; }
      if (hash.startsWith("tab-")) { setTab(hash.slice(4)); return; }
      const found = flat.findIndex((row) => row.slug === hash);
      if (found >= 0) {
        setActive(found);
        setOpen((prev) => ({ ...prev, [flat[found].wi]: true }));
        setWatching(true);
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [flat]);

  useEffect(() => {
    const onStats = (event: Event) => {
      const data = (event as CustomEvent<{ course?: string | null; rating_avg?: number | null; rating_count?: number; my_stars?: number | null; views?: number | null }>).detail;
      if (!data || data.course !== course.code) return;
      setCourseStars({ avg: data.rating_avg ?? null, count: data.rating_count || 0, mine: data.my_stars ?? null, views: data.views ?? null });
    };
    window.addEventListener("companion-traffic", onStats);
    return () => window.removeEventListener("companion-traffic", onStats);
  }, [course.code]);

  useEffect(() => {
    const client = browserClient();
    if (!client) return;
    const extra = (course.extra_tabs || []).flatMap((tab) => tab.links || []).map((link) => link.url);
    const urls = [...course.resources.map((r) => r.url), ...extra].filter((url) => /^https?:\/\//.test(url)).slice(0, 80);
    if (!urls.length) return;
    client.rpc("resource_scores", { p_urls: urls }).then(({ data }) => {
      const next: typeof scores = {};
      (data || []).forEach((row: { url: string; rating_avg: number | null; rating_count: number; my_stars: number | null }) => { next[row.url] = row; });
      setScores(next);
    });
  }, [course.code, course.resources, user]);

  useEffect(() => {
    if (!watching || active == null) return;
    const shortLandscape = window.matchMedia("(orientation: landscape) and (max-height: 480px) and (max-width: 1023px)");
    const id = window.setTimeout(() => lectureRef.current?.scrollIntoView({
      block: "start",
      behavior: shortLandscape.matches ? "auto" : "smooth",
    }), 60);
    let frame = 0;
    const fitAfterRotation = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      frame = requestAnimationFrame(() => {
        const panel = lectureRef.current;
        const video = panel?.querySelector("iframe")?.getBoundingClientRect();
        if (video && video.bottom > 0 && video.top < window.innerHeight) {
          panel?.scrollIntoView({ block: "start" });
        }
      });
    };
    shortLandscape.addEventListener("change", fitAfterRotation);
    return () => {
      window.clearTimeout(id);
      cancelAnimationFrame(frame);
      shortLandscape.removeEventListener("change", fitAfterRotation);
    };
  }, [watching, active]);

  // When the top bar is compact (scrolled down), the course title, tabs and progress move into it.
  const [navSlot, setNavSlot] = useState<HTMLElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  // From the compact bar, show the chosen tab from its start.
  const toBody = () => {
    if (!bodyRef.current) return;
    const top = bodyRef.current.getBoundingClientRect().top + window.scrollY - 64;
    if (window.scrollY > top) requestAnimationFrame(() => window.scrollTo({ top }));
  };
  useEffect(() => {
    const sync = (on: boolean) => requestAnimationFrame(() => setNavSlot(on ? document.getElementById("nav-course-slot") : null));
    const onEvent = (event: Event) => sync(Boolean((event as CustomEvent<boolean>).detail));
    sync(Boolean((window as unknown as { __companionCompact?: boolean }).__companionCompact));
    window.addEventListener("companion-compact", onEvent);
    return () => window.removeEventListener("companion-compact", onEvent);
  }, []);

  function select(index: number) {
    const row = flat[index];
    setLectureListOpen(false);
    setActive(index);
    setWatching(true);
    setOpen((prev) => ({ ...prev, [row.wi]: true }));
    remember(course.code, row.key);
    history.replaceState(null, "", `#${row.slug}`);
  }

  // The last opened lecture, or the first unwatched one after it.
  const lastOpened = flat.findIndex((row) => row.key === lastKey(course.code));
  const next = flat.slice(Math.max(0, lastOpened)).find((row) => !isDone(course.code, row.key)) || flat.find((row) => !isDone(course.code, row.key));
  const current = active != null ? flat[active] : null;
  const currentItem = current ? course.weeks_data[current.wi].items[current.ii] : null;
  const lectureQuery = filter.trim().toLowerCase();
  const matchingLectures = flat.filter((row) =>
    (!unwatched || !isDone(course.code, row.key)) && (!lectureQuery || `${row.n} ${row.t}`.toLowerCase().includes(lectureQuery)),
  );
  const tabs = ["overview", "syllabus", "resources", ...(course.resources.some(isPyq) ? ["pyq"] : []), ...(notes ? ["notes"] : []), "reviews", ...(course.extra_tabs || []).map((t) => t.id), ...(course.tips?.length ? ["problems"] : [])];
  const labels: Record<string, string> = { overview: "Dashboard", pyq: "PYQs", notes: "Notes", resources: "Resources", syllabus: "Syllabus", reviews: "Reviews", problems: "Common problems" };
  (course.extra_tabs || []).forEach((t) => { labels[t.id] = t.label; });
  // Past papers live on the Dashboard tab only; the Resources tab lists everything else.
  const pyqs = course.resources.filter(isPyq);
  const otherResources = course.resources.filter((r) => !isPyq(r));
  const groups = groupTabs(otherResources);
  const shown = otherResources.filter((r) => group === "All" || (group === "Other" ? !r.group : r.group === group));

  async function rateResource(resource: Resource, stars: number) {
    const client = browserClient();
    if (!client || !user) { if (enabled) signIn(); return; }
    const { data } = await client.rpc("rate_resource", { p_course: course.code, p_url: resource.url, p_stars: stars });
    if (data) setScores((prev) => ({ ...prev, [resource.url]: data }));
  }
  async function rateCourse(stars: number) {
    const client = browserClient();
    if (!client || !user) { if (enabled) signIn(); return; }
    const { data } = await client.rpc("rate_course", { p_course: course.code, p_stars: stars });
    if (data) setCourseStars({ avg: data.rating_avg ?? null, count: data.rating_count || 0, mine: data.my_stars ?? stars, views: data.views ?? courseStars.views });
  }

  async function sendSuggestion(form: FormData) {
    const payload = {
      url: String(form.get("url") || ""),
      label: String(form.get("label") || ""),
      desc: String(form.get("desc") || ""),
      by: String(form.get("by") || ""),
      group: String(form.get("group") || "Notes"),
    };
    if (!/^https?:\/\/\S+$/i.test(payload.url.trim())) {
      setMsg("Enter a link that starts with https://");
      return;
    }
    payload.url = payload.url.trim();
    const client = browserClient();
    if (client && user && suggest) {
      const { error } = await client.from("suggestions").insert({ user_id: user.id, course_code: course.code, kind: suggest, payload });
      setMsg(error ? error.message : "Sent. A moderator will look at it.");
      if (!error) setSuggest(null);
      return;
    }
    setMsg("Sign in to send this.");
  }

  const sections = current ? ["lecture", ...tabs] : tabs;
  const currentSection = watching ? "lecture" : tab;

  // Tabs in the bar: keep the open one in view, and fade an edge while more tabs follow there.
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const [tabsCut, setTabsCut] = useState<{ left: number; right: number } | null>(null);
  useEffect(() => {
    const row = tabsRef.current;
    if (!row) return;
    const check = () => {
      const left = row.scrollLeft > 2 ? 2 : 0;
      const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 2 ? 2 : 0;
      setTabsCut((old) => (!left && !right ? null : old?.left === left && old.right === right ? old : { left, right }));
    };
    const show = () => {
      const on = row.querySelector<HTMLElement>("[data-on]");
      if (on) {
        const start = on.offsetLeft - row.offsetLeft;
        if (start < row.scrollLeft) row.scrollLeft = start - 36;
        else if (start + on.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = start + on.offsetWidth - row.clientWidth + 36;
      }
      check();
    };
    show();
    const size = new ResizeObserver(show);
    size.observe(row);
    row.addEventListener("scroll", check, { passive: true });
    return () => { size.disconnect(); row.removeEventListener("scroll", check); };
  }, [navSlot, currentSection, sections.length]);

  function showSection(id: string) {
    // The notes are pages of their own, with this same bar on top.
    if (id === "notes" && notes) { window.location.href = noteUrl(notes.slug, "", "chapters"); return; }
    setLectureListOpen(false);
    if (id === "lecture" && current) {
      setWatching(true);
      history.replaceState(null, "", `#${current.slug}`);
    } else {
      setWatching(false);
      setTab(id);
      history.replaceState(null, "", course.extra_tabs?.some((extra) => extra.id === id) ? `#tab-${id}` : `#${id}`);
    }
    toBody();
  }

  function toggleLectureList() {
    setLectureListOpen(!lectureListOpen);
    if (!lectureListOpen) {
      requestAnimationFrame(() => lectureListRef.current?.scrollIntoView({ block: "nearest" }));
    }
  }

  return (
    <div className="xl:-mx-16">
      <h1 className="sr-only">{course.code} {decodeText(course.title)}</h1>
      {navSlot && createPortal(
        <div className="flex min-w-0 flex-1 items-center gap-1 lg:gap-3">
          <span className="mono hidden shrink-0 text-xs text-accent sm:inline">{course.code}</span>
          <span className="hidden min-w-[4.5rem] max-w-[14rem] shrink-[9999] truncate font-serif text-base text-heading xl:inline" title={decodeText(course.title)}>{decodeText(course.title)}</span>
          <select aria-label="Course section" value={currentSection} onChange={(event) => showSection(event.target.value)} className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-1 text-sm text-ink lg:hidden">
            {sections.map((id) => <option key={id} value={id}>{id === "lecture" ? "Lecture" : labels[id]}</option>)}
          </select>
          {flat.length > 0 && (
            <button type="button" aria-label="Lectures" title="Find a lecture" aria-controls="course-lecture-list" aria-expanded={lectureListOpen} onClick={toggleLectureList} className="inline-flex h-9 min-w-8 shrink-0 items-center justify-center gap-1 rounded-lg border border-line bg-surface px-1.5 text-sm hover:bg-hover lg:hidden">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden min-[375px]:inline">Lectures</span>
            </button>
          )}
          <div ref={tabsRef} style={tabsCut ? { maskImage: `linear-gradient(to right, transparent, #000 ${tabsCut.left}rem, #000 calc(100% - ${tabsCut.right}rem), transparent)` } : undefined} className="hidden min-w-0 flex-auto gap-0.5 overflow-x-auto text-sm [scrollbar-width:none] lg:flex">
            {sections.map((id) => <button key={id} type="button" data-on={currentSection === id || undefined} onClick={() => showSection(id)} className={`shrink-0 rounded-full px-2.5 py-1 ${currentSection === id ? "bg-accent/15 text-accent" : "text-muted hover:bg-hover hover:text-ink"}`}>{id === "lecture" ? "Lecture" : labels[id]}</button>)}
          </div>
          <label className="relative hidden w-52 min-w-[9.5rem] shrink-[9999] lg:block">
            <span className="sr-only">Find a lecture</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find a lecture" className="h-8 w-full rounded-full border border-line bg-surface pl-8 pr-2 text-sm outline-none focus:border-accent" />
          </label>
        </div>,
        navSlot,
      )}

      <div ref={bodyRef} className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
        <aside id="course-lecture-list" ref={lectureListRef} className={`panel order-first max-h-[min(45dvh,28rem)] scroll-mt-14 overflow-auto ${lectureListOpen ? "" : "hidden"} lg:sticky lg:top-[3.5rem] lg:block lg:h-[calc(100vh-6rem)] lg:max-h-none`}>
          <div className="space-y-2 border-b border-line p-3">
            <input aria-label="Find a lecture" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find a lecture" className="h-9 w-full rounded-full border border-line bg-canvas px-3 text-base outline-none lg:hidden" />
            <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={unwatched} onChange={(e) => setUnwatched(e.target.checked)} /> Unwatched only</label>
            <div className="flex gap-2 text-xs">
              <button type="button" className="hover:text-accent" onClick={() => setOpen(Object.fromEntries(course.weeks_data.map((_, i) => [i, true])))}>Expand all</button>
              <button type="button" className="hover:text-accent" onClick={() => setOpen({})}>Collapse all</button>
            </div>
          </div>
          {matchingLectures.length === 0 && (
            <p role="status" className="p-3 text-sm text-muted">
              {lectureQuery ? "No lectures match your search." : unwatched ? "No unwatched lectures." : "No lectures are listed for this course."}
            </p>
          )}
          {course.weeks_data.map((week, wi) => {
            const rows = matchingLectures.filter((row) => row.wi === wi);
            const all = flat.filter((row) => row.wi === wi);
            const n = watchedCount(course.code, all.map((row) => row.key));
            if (!rows.length && (lectureQuery || unwatched)) return null;
            return (
              <div key={week.w + wi} className="border-b border-line">
                <button type="button" className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-hover" onClick={() => setOpen((prev) => ({ ...prev, [wi]: !prev[wi] }))}>
                  <span>{week.w}</span>
                  <span className="mono text-xs text-muted">{n}/{all.length}</span>
                </button>
                {(open[wi] || lectureQuery) && rows.map((row) => {
                  const on = isDone(course.code, row.key);
                  const item = course.weeks_data[row.wi]?.items[row.ii];
                  return (
                    <div key={row.key} id={row.slug} className={`flex items-start gap-2 px-3 py-1.5 text-sm ${active === flat.indexOf(row) ? "bg-hover" : ""}`}>
                      <input type="checkbox" checked={on} className="mt-1 accent-[var(--accent)]" onChange={() => toggle(course.code, row.key)} aria-label={`Mark ${row.t}`} />
                      <div className="min-w-0 flex-1">
                        <button type="button" className="w-full text-left" onClick={() => select(flat.indexOf(row))}>
                          <span className="mono mr-2 text-[11px] text-muted">{row.n}</span>
                          <span className={on ? "text-good" : ""}>{decodeText(row.t)}</span>
                        </button>
                        {item && (item.v || item.s || item.dv || item.c) && (
                          <span className="mt-0.5 flex flex-wrap gap-2 text-[11px]">
                            {item.v && <a className="text-accent" href={`https://www.youtube.com/watch?v=${item.v}`} target="_blank" rel="noreferrer">Video</a>}
                            {item.s && <a className="text-accent" href={item.s} target="_blank" rel="noreferrer">Slides</a>}
                            {item.dv && <a className="text-accent" href={item.dv} target="_blank" rel="noreferrer">Drive</a>}
                            {item.c && <a className="text-accent" href={item.c} target="_blank" rel="noreferrer">Code</a>}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                {open[wi] && all.length > 0 && (
                  <button type="button" className="px-3 pb-2 text-xs text-muted hover:text-accent" onClick={() => setMany(course.code, all.map((row) => row.key), n !== all.length)}>
                    {n === all.length ? "Clear week" : "Mark week watched"}
                  </button>
                )}
              </div>
            );
          })}
        </aside>

        <section className="min-w-0">
          {!watching && (
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {isEnrolled ? (
                <SiteLink href="/tools/my-term" className="rounded-full border border-line px-3 py-1.5 text-sm text-good hover:bg-hover">Added · My Courses</SiteLink>
              ) : (
                <button type="button" disabled={!ready} onClick={() => setEnrollments([...enrollments, course.code])}
                  className="rounded-full border border-line px-3 py-1.5 text-sm hover:bg-hover">Add to My Courses</button>
              )}
              {hasGrading && (
                <Link href={`/tools/calculator#${course.code.toLowerCase()}`} className="rounded-full border border-line px-3 py-1.5 text-sm hover:bg-hover">Calculate grade</Link>
              )}
            </div>
          )}
          {watching && current && currentItem && (() => {
            const seen = isDone(course.code, current.key);
            const btn = "rounded-full border border-line px-4 py-1 text-sm hover:bg-hover disabled:opacity-40 disabled:hover:bg-transparent";
            return (
              <div ref={lectureRef} className={`panel scroll-mt-[3.5rem] p-3 ${currentItem.v ? "course-video-panel" : ""}`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <h2 className="min-w-0 text-lg sm:flex-1">{decodeText(current.t)}</h2>
                  <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                    <button type="button" className={btn} disabled={active! <= 0} onClick={() => active! > 0 && select(active! - 1)}>Previous</button>
                    <button type="button" onClick={() => toggle(course.code, current.key)} aria-pressed={seen} className={`rounded-full px-4 py-1 text-sm ${seen ? "border border-line text-good" : "bg-accent"}`} style={seen ? undefined : { color: "var(--on-accent)" }}>{seen ? "Watched ✓" : "Mark as watched"}</button>
                    <button type="button" className={btn} disabled={active! >= flat.length - 1} onClick={() => active! < flat.length - 1 && select(active! + 1)}>Next</button>
                  </div>
                </div>
                {currentItem.v ? (
                  <div className="course-video-player mt-3">
                    <iframe key={currentItem.v} title={decodeText(current.t)} className="block aspect-video w-full rounded-lg border border-line" src={`https://www.youtube.com/embed/${currentItem.v}`} allowFullScreen />
                  </div>
                ) : <p className="mt-3 text-sm text-muted">No YouTube video for this one yet.</p>}
                {(currentItem.s || currentItem.dv || currentItem.c) && (
                  <div className="mt-2 flex flex-wrap gap-4 text-sm">
                    {currentItem.s && <a className="text-accent" href={currentItem.s} target="_blank" rel="noreferrer">Slides</a>}
                    {currentItem.dv && <a className="text-accent" href={currentItem.dv} target="_blank" rel="noreferrer">Drive video</a>}
                    {currentItem.c && <a className="text-accent" href={currentItem.c} target="_blank" rel="noreferrer">Code</a>}
                  </div>
                )}
              </div>
            );
          })()}

          {watching && current && (
            <div className="mt-4">
              <AiExplain
                course={{ code: course.code, title: course.title, program: course.program }}
                lecture={decodeText(current.t)}
              />
            </div>
          )}

          {!watching && tab === "overview" && (() => {
            const pctDone = keys.length ? Math.round((done / keys.length) * 100) : 0;
            const examRows = [
              ...([["quiz1", "Quiz 1"], ["quiz2", "Quiz 2"], ["endterm", "End term exam"]] as const).map(([key, label]) => {
                const part = calendar?.[key], date = examDates?.[key] || "";
                return { key: key as string, label, date, last: part?.held ? date : "", weeks: part?.held ? part.weeks : "", when: part?.held ? (date ? shortDate(date) : part.mode) : "Not held" };
              }),
              ...oppes.map((item) => ({ key: `oppe-${item.date}`, label: item.label, date: item.date, last: item.end || item.date, weeks: "", when: shortRange(item) })),
            ].sort((a, b) => a.date.localeCompare(b.date));
            const nextExam = today ? examRows.find((row) => row.last >= today) : undefined;
            const started = done > 0 || lastOpened >= 0;
            return (
            <div className="space-y-8">
              <div className="panel grid gap-5 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wide text-muted">{!keys.length ? "Lectures" : next ? (started ? "Continue where you left off" : "Start here") : "All done"}</p>
                  <h2 className="mt-1 text-xl">{!keys.length ? "No lecture videos are listed for this course yet." : next ? decodeText(next.t) : "You have watched every lecture in this course."}</h2>
                  {next && <p className="mono mt-1 text-xs text-muted">{next.week} · {next.n}</p>}
                  {keys.length > 0 && (
                  <div className="mt-4 max-w-md">
                    <div className="bar-track"><div className="bar-fill" style={{ width: `${pctDone}%` }} /></div>
                    <p className="mono mt-1.5 text-xs text-muted">{done} of {keys.length} lectures watched · {pctDone}%</p>
                  </div>
                  )}
                </div>
                {next && <button type="button" className="justify-self-start rounded-full bg-accent px-5 py-2 text-sm text-on-accent sm:justify-self-end" onClick={() => select(flat.indexOf(next))}>{started ? "Continue" : "Start lectures"}</button>}
              </div>

              {notes && <CourseNotesCard set={notes} />}

              {course.weeks_data.length > 1 && (
                <div>
                  <h2 className="text-2xl">Weeks</h2>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {course.weeks_data.map((week, wi) => {
                      const rows = flat.filter((row) => row.wi === wi);
                      if (!rows.length) return null;
                      const n = watchedCount(course.code, rows.map((row) => row.key));
                      const full = n === rows.length;
                      const target = rows.find((row) => !isDone(course.code, row.key)) || rows[0];
                      const num = /\d+/.exec(week.w)?.[0];
                      const chapter = notes && num ? notes.chapters.find((c) => c.slug === `week-${num}`) : undefined;
                      return (
                        <div key={week.w + wi} className={`rounded-xl border bg-surface ${full ? "border-good/50" : "border-line"}`}>
                          <button type="button" onClick={() => select(flat.indexOf(target))} className={`block w-full px-3 py-2.5 text-left hover:bg-hover ${chapter ? "rounded-t-xl" : "rounded-xl"}`}>
                            <span className="block text-sm">{week.w}</span>
                            <span className={`mono block text-[11px] ${full ? "text-good" : "text-muted"}`}>{n}/{rows.length} lectures{full ? " ✓" : ""}</span>
                            <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-accent" style={{ width: `${Math.round((n / rows.length) * 100)}%` }} /></span>
                          </button>
                          {notes && chapter && (
                            <div className="flex flex-wrap gap-x-1 border-t border-line px-1.5 py-1 text-xs">
                              <a href={noteUrl(notes.slug, chapter.slug)} className="inline-flex min-h-9 items-center rounded-full px-2.5 text-accent hover:bg-hover">Notes</a>
                              {chapter.cheat && <a href={noteUrl(notes.slug, `${chapter.slug}-cheat`)} className="inline-flex min-h-9 items-center rounded-full px-2.5 text-accent hover:bg-hover">Cheat sheet</a>}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="panel p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <h2 className="text-lg">Exams</h2>
                    <TermSource term={termName} href={examSource} label="IITM academic calendar" />
                  </div>
                  {calendar ? (
                    <ul className="mt-2 text-sm">
                      {examRows.map((row) => (
                        <li key={row.key} className={`flex justify-between gap-4 border-b border-line py-2 last:border-0 ${nextExam?.key === row.key ? "font-medium text-ink" : ""}`}>
                          <span>{row.label}{row.weeks ? <span className="text-muted"> · {row.weeks}</span> : null}</span>
                          <span className="shrink-0 text-muted">{row.when}</span>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-2 text-sm text-muted">This course is not in the {termName} exam circular.</p>}
                  {nextExam && <p className="mt-3 text-xs text-muted">Next up: {nextExam.label}, {nextExam.when}.{nextExam.key.startsWith("oppe-") && " Check your slot."}</p>}
                  {gradingDoc && calendar && <p className="mt-2 text-xs"><a href={gradingDoc} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">Grading rules in the {termName} grading document</a></p>}
                </div>
                <div className="panel p-5">
                  <h2 className="text-lg">About this course</h2>
                  <dl className="mt-2 grid grid-cols-[6.5rem_1fr] gap-y-2 text-sm">
                    <dt className="text-muted">Instructor</dt><dd>{decodeText(course.instructor) || "-"}</dd>
                    <dt className="text-muted">Level</dt><dd>{course.program}</dd>
                    <dt className="text-muted">Credits</dt><dd>{course.credits}</dd>
                    <dt className="text-muted">Prerequisite</dt><dd>{course.prereq ? decodeText(course.prereq) : "None listed"}</dd>
                  </dl>
                  <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
                    <Stars value={courseStars.mine || 0} label="Rate this course from 1 to 5" onRate={rateCourse} />
                    <span className="text-xs text-muted">{courseStars.count ? `${courseStars.avg} from ${courseStars.count} ${courseStars.count === 1 ? "rating" : "ratings"}` : (user ? "Be the first to rate" : "Sign in to rate")}</span>
                    <button type="button" className="-my-1.5 ml-auto py-1.5 text-sm text-accent" onClick={() => showSection("syllabus")}>Syllabus</button>
                  </div>
                </div>
              </div>

              <AiExplain course={{ code: course.code, title: course.title, program: course.program }} />

            </div>
            );
          })()}

          {!watching && tab === "pyq" && (
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-2xl">Previous year questions</h2>
              </div>
              <p className="mt-1 text-sm text-muted">Past quiz, end term and OPPE papers for {course.code}.</p>
              <PyqLeaderboard code={course.code} user={user} />
              <CoursePracticePapers code={course.code} />
              <h3 className="mt-6 font-sans text-lg font-semibold text-heading">Past paper sources</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {pyqs.map((resource) => (
                  <ResourceCard key={resource.url + resource.label} resource={resource} signedIn={!!user} mine={scores[resource.url]?.my_stars || undefined} avg={scores[resource.url]?.rating_avg} count={scores[resource.url]?.rating_count} onRate={(stars) => rateResource(resource, stars)} />
                ))}
              </div>
            </div>
          )}


          {!watching && tab === "resources" && (() => {
            const card = (resource: Resource) => (
              <ResourceCard key={resource.url + resource.label} resource={resource} signedIn={!!user} mine={scores[resource.url]?.my_stars || undefined} avg={scores[resource.url]?.rating_avg} count={scores[resource.url]?.rating_count} onRate={(stars) => rateResource(resource, stars)} />
            );
            const sections = groups.filter((name) => name !== "All").map((name) => ({ name, items: otherResources.filter((r) => (name === "Other" ? !r.group : r.group === name)) })).filter((sec) => sec.items.length);
            const field = "h-9 w-full rounded-lg border border-line bg-canvas px-3 text-sm outline-none focus:border-accent";
            return (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-2xl">Resources</h2>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="rounded-full bg-accent px-3.5 py-1 text-sm text-on-accent" onClick={() => { setMsg(""); setSuggest(suggest === "new_resource" ? null : "new_resource"); }}>Suggest a resource</button>
                  <button type="button" className="rounded-full border border-line bg-surface px-3.5 py-1 text-sm text-muted hover:bg-hover hover:text-ink" onClick={() => { setMsg(""); setSuggest(suggest === "broken_link" ? null : "broken_link"); }}>Report a broken link</button>
                </div>
              </div>
              {(course.resources_note || pyqs.length > 0) && (
                <p className="mt-1 text-sm text-muted">
                  {course.resources_note ? `${course.resources_note} ` : ""}
                  {pyqs.length > 0 && <>Past papers are in the <button type="button" className="text-accent hover:underline" onClick={() => showSection("pyq")}>PYQs</button> tab.</>}
                </p>
              )}

              {msg && !suggest && <p className="mt-3 text-sm text-good">{msg}</p>}
              {suggest && !user && (
                <div className="panel mt-4 p-5">
                  <p className="font-medium">{suggest === "new_resource" ? "Suggest a resource" : "Report a broken link"}</p>
                  <p className="mt-1 text-sm text-muted">{enabled ? "Sign in with Google to send it. A moderator checks every suggestion before it goes live." : "Suggestions need sign-in, which is not switched on for this copy of the site."} You can also use the <a href={CONTACT_FORM} target="_blank" rel="noreferrer" className="text-accent hover:underline">contact form</a>.</p>
                  <div className="mt-3 flex gap-2">
                    {enabled && <button type="button" onClick={signIn} className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent">Sign in</button>}
                    <button type="button" onClick={() => setSuggest(null)} className="rounded-full border border-line px-4 py-1.5 text-sm hover:bg-hover">Close</button>
                  </div>
                </div>
              )}
              {suggest && user && (
                <form className="panel mt-4 grid gap-3 p-5 sm:grid-cols-2" action={(form) => sendSuggestion(form)}>
                  <p className="font-medium sm:col-span-2">{suggest === "new_resource" ? `Suggest a resource for ${course.code}` : `Report a broken link in ${course.code}`}</p>
                  <label className="grid gap-1 text-xs text-muted sm:col-span-2">Link<input name="url" type="url" required placeholder="https://" className={field} /></label>
                  <label className="grid gap-1 text-xs text-muted">{suggest === "new_resource" ? "What is it?" : "Which resource?"}<input name="label" required className={field} /></label>
                  <label className="grid gap-1 text-xs text-muted">One line about it (optional)<input name="desc" className={field} /></label>
                  {suggest === "new_resource" && (
                    <>
                      <label className="grid gap-1 text-xs text-muted">Who made it?<input name="by" className={field} /></label>
                      <label className="grid gap-1 text-xs text-muted">Kind
                        <select name="group" className={field}>
                          {["Notes", "Previous year questions", "Course material", "Practice", "Other"].map((g) => <option key={g}>{g}</option>)}
                        </select>
                      </label>
                    </>
                  )}
                  <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                    <button className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent" type="submit">Send</button>
                    <button type="button" className="rounded-full border border-line px-4 py-1.5 text-sm hover:bg-hover" onClick={() => setSuggest(null)}>Cancel</button>
                    {msg && <p className="text-sm text-muted">{msg}</p>}
                  </div>
                </form>
              )}

              {!scamHidden && (
                <p className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-2 text-sm">
                  <Link href="/scam-alert" className="text-muted hover:text-ink">Scam alert: do not pay for internships or “mandatory” courses that arrive by mail.</Link>
                  <button type="button" className="shrink-0 text-xs text-muted hover:text-ink" onClick={() => { setScamHidden(true); try { localStorage.setItem("companion-scam-dismiss", "1"); } catch { /* ignore */ } }}>Dismiss</button>
                </p>
              )}

              {groups.length > 2 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {groups.map((name) => (
                    <button key={name} type="button" onClick={() => setGroup(name)} className={`rounded-full border px-3 py-1 text-sm ${group === name ? "border-accent bg-accent/15 text-accent" : "border-line bg-surface text-muted hover:bg-hover hover:text-ink"}`}>
                      {name}
                    </button>
                  ))}
                </div>
              )}

              {otherResources.length === 0 ? (
                <p className="mt-4 text-sm text-muted">No other resources for this course yet. Suggest one above.</p>
              ) : group === "All" && sections.length > 1 ? (
                <div className="mt-6 space-y-8">
                  {sections.map((sec) => (
                    <section key={sec.name}>
                      <h3 className="text-lg">{sec.name}</h3>
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">{sec.items.map(card)}</div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">{shown.map(card)}</div>
              )}
            </div>
            );
          })()}

          {!watching && tab === "syllabus" && (() => {
            const paras = course.syllabus?.description_paragraphs || [];
            const ltpc = paras.find((para) => /credits:/i.test(para))?.replace(/<[^>]+>/g, "").split(":").pop()?.trim();
            const about = paras.filter((para) => !/credits:/i.test(para));
            const weeks = course.syllabus?.weeks_text || [];
            const faculty = course.syllabus?.faculty || [];
            return (
            <div className="grid gap-8 xl:grid-cols-[1fr_17rem]">
              <div className="min-w-0 space-y-8">
                {(about.length > 0 || course.syllabus_body_html) && (
                  <section>
                    <h2 className="text-2xl">About the course</h2>
                    <div className="mt-2 max-w-3xl space-y-3 text-sm leading-7 text-muted">
                      {about.map((para) => <p key={para.slice(0, 24)} dangerouslySetInnerHTML={{ __html: para }} />)}
                      {course.syllabus_body_html && <div className="space-y-3 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 [&_b]:font-medium [&_b]:text-ink [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: course.syllabus_body_html.replace(/<script[\s\S]*?<\/script>/gi, "") }} />}
                    </div>
                  </section>
                )}
                {weeks.length > 0 && (
                  <section>
                    <h2 className="text-2xl">Week by week</h2>
                    <ol className="mt-3 space-y-2">
                      {weeks.map((week) => {
                        const wi = course.weeks_data.findIndex((w) => w.w.trim().toLowerCase() === week.label.trim().toLowerCase());
                        const rows = wi >= 0 ? flat.filter((row) => row.wi === wi) : [];
                        const target = rows.find((row) => !isDone(course.code, row.key)) || rows[0];
                        return (
                          <li key={week.label} className="panel flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:gap-4">
                            <span className="mono w-20 shrink-0 text-xs leading-6 text-accent">{week.label}</span>
                            <p className="min-w-0 flex-1 text-sm leading-6">{decodeText(week.text)}</p>
                            {target && (
                              <button type="button" onClick={() => select(flat.indexOf(target))} className="shrink-0 self-start rounded-full border border-line px-3 py-1 text-xs text-muted hover:bg-hover hover:text-ink">
                                {rows.length} {rows.length === 1 ? "lecture" : "lectures"} · Watch
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                    {course.syllabus?.weeks_note && <p className="mt-2 text-xs text-muted">{decodeText(course.syllabus.weeks_note)}</p>}
                  </section>
                )}
                {!about.length && !course.syllabus_body_html && !weeks.length && <p className="text-sm text-muted">No syllabus has been added for this course yet.</p>}
              </div>
              <aside className="h-fit xl:sticky xl:top-[3.5rem]">
                <div className="panel p-5">
                  <h2 className="text-lg">Course facts</h2>
                  <dl className="mt-2 grid grid-cols-[6rem_1fr] gap-y-2 text-sm">
                    <dt className="text-muted">Code</dt><dd className="mono">{course.code}</dd>
                    <dt className="text-muted">Level</dt><dd>{course.program}</dd>
                    <dt className="text-muted">Credits</dt><dd>{course.credits}</dd>
                    {ltpc && <><dt className="text-muted" title="Lectures-Tutorials-Practicals-Credits">L-T-P-C</dt><dd className="mono">{ltpc}</dd></>}
                    <dt className="text-muted">Prerequisite</dt><dd>{course.prereq ? decodeText(course.prereq) : "None listed"}</dd>
                  </dl>
                  {(faculty.length > 0 || course.instructor) && (
                    <div className="mt-4 border-t border-line pt-3">
                      <p className="text-xs uppercase tracking-wide text-muted">Faculty</p>
                      <ul className="mt-1.5 space-y-1 text-sm">
                        {(faculty.length ? faculty : [course.instructor]).map((name) => <li key={name}>{decodeText(name)}</li>)}
                      </ul>
                      {course.syllabus?.faculty_note && <p className="mt-2 text-xs text-muted">{decodeText(course.syllabus.faculty_note)}</p>}
                    </div>
                  )}
                </div>
              </aside>
            </div>
            );
          })()}

          {!watching && tab === "reviews" && (
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl">Rating</h2>
                <div className="panel mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 p-5">
                  <p className="font-serif text-3xl text-heading">{courseStars.avg ?? "-"}<span className="text-base text-muted"> / 5</span></p>
                  <div>
                    <Stars value={courseStars.mine || 0} label="Rate this course from 1 to 5" onRate={rateCourse} />
                    <p className="mt-1 text-xs text-muted">{courseStars.count ? `${courseStars.count} ${courseStars.count === 1 ? "rating" : "ratings"}` : "No ratings yet"}{courseStars.views != null ? ` · ${courseStars.views} views` : ""}{!user && enabled ? " · Sign in to rate" : courseStars.mine ? ` · You rated ${courseStars.mine}` : ""}</p>
                  </div>
                </div>
              </section>
              <CourseReviews code={course.code} forum={course.forum_summary} />
            </div>
          )}

          {!watching && tab === "problems" && (
            <div>
              <h2 className="text-2xl">Common problems</h2>
              {course.tips_note && <p className="mt-1 max-w-3xl text-sm text-muted">{course.tips_note}</p>}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(course.tips || []).map((tip) => (
                  <article key={tip.q} className={`panel relative flex flex-col p-4 ${tip.t ? "transition-colors hover:border-accent hover:bg-hover" : ""}`}>
                    <h3 className="font-sans text-sm font-medium tracking-normal text-ink">{tip.q}</h3>
                    <p className="mb-3 mt-1 text-sm leading-6 text-muted">{tip.a}</p>
                    {tip.t ? <a className="mt-auto text-sm text-accent after:absolute after:inset-0 after:rounded-[18px] after:content-['']" href={`https://discourse.onlinedegree.iitm.ac.in/t/${tip.t}`} target="_blank" rel="noreferrer">Discourse thread</a> : null}
                  </article>
                ))}
              </div>
            </div>
          )}
          <nav className="sr-only">
            {(course.tips || []).filter((tip) => tip.t).map((tip) => (
              <a key={tip.t} href={`https://discourse.onlinedegree.iitm.ac.in/t/${tip.t}`}>{tip.q}</a>
            ))}
          </nav>

          {(course.extra_tabs || []).filter((extra) => !watching && extra.id === tab).map((extra) => <ExtraPane key={extra.id} tab={extra} signedIn={!!user} onRate={rateResource} scores={scores} onSuggest={() => { setMsg(""); setSuggest("new_resource"); showSection("resources"); }} />)}
          <Footer inline />
        </section>
      </div>
    </div>
  );
}

function ExtraPane({ tab, signedIn, onRate, scores, onSuggest }: { tab: ExtraTab; signedIn: boolean; onRate: (resource: Resource, stars: number) => void; scores: Record<string, { rating_avg: number | null; rating_count: number; my_stars: number | null }>; onSuggest: () => void }) {
  const links = tab.links || [];
  const sessions = tab.sessions || [];
  const groups = [...new Set(links.map((link) => link.group || ""))];
  const site = tab.button || (tab.embed ? { label: "Open in a new tab", url: tab.embed.url } : null);
  const empty = !links.length && !sessions.length && !tab.embed;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">{tab.label}</h2>
        {site && <a href={site.url} className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent" target="_blank" rel="noreferrer">{site.label}</a>}
      </div>
      {empty ? (
        <div className="panel mt-3 flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="min-w-0 max-w-2xl flex-1 basis-72 text-sm leading-6 text-muted">{tab.standfirst}</p>
          <button type="button" onClick={onSuggest} className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent">Suggest a resource</button>
        </div>
      ) : tab.standfirst ? <p className="mt-1 max-w-3xl text-sm text-muted">{tab.standfirst}</p> : null}
      {tab.note && <p className="mt-2 max-w-3xl text-sm text-muted">{tab.note}</p>}

      {tab.embed?.url && (
        <div className="panel mt-4 overflow-hidden">
          <iframe title={tab.embed.title || tab.label} src={tab.embed.url} className="block h-[75vh] w-full" />
        </div>
      )}

      {links.length > 0 && (
        <div className="mt-6 space-y-8">
          {groups.map((name) => (
            <section key={name}>
              {groups.length > 1 && <h3 className="mb-2 text-lg">{name || "Other"}</h3>}
              <div className="grid gap-3 sm:grid-cols-2">
                {links.filter((link) => (link.group || "") === name).map((link) => (
                  <ResourceCard key={link.url + link.label} resource={link} signedIn={signedIn} mine={scores[link.url]?.my_stars || undefined} avg={scores[link.url]?.rating_avg} count={scores[link.url]?.rating_count} onRate={(stars) => onRate(link, stars)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {sessions.map((session) => (
        <section key={session.term} className="mt-6">
          <h3 className="text-lg">{session.term}</h3>
          <div className="mt-2 space-y-4">
            {session.items.map((item) => (
              <article key={item.title} className="panel p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="min-w-0 text-base font-medium">{item.title}</h4>
                  {item.url && <a href={item.url} className="rounded-full border border-line px-3 py-1 text-sm hover:bg-hover" target="_blank" rel="noreferrer">Watch</a>}
                </div>
                {(item.topics || []).length > 0 && (
                  <ul className="mt-3 gap-x-8 border-t border-line pt-2 md:columns-2">
                    {(item.topics || []).map((topic) => (
                      <li key={topic.label + topic.time} className={`relative flex break-inside-avoid items-baseline gap-3 rounded-lg px-2 py-1.5 text-sm ${topic.url ? "hover:bg-hover" : ""}`}>
                        {topic.time && <span className="mono w-14 shrink-0 text-xs text-accent">{topic.time}</span>}
                        {topic.url ? <a href={topic.url} className="min-w-0 after:absolute after:inset-0 after:content-['']" target="_blank" rel="noreferrer">{topic.label}</a> : <span className="min-w-0">{topic.label}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

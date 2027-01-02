"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, BookOpenCheck, CalendarRange, Clapperboard, GraduationCap, PencilLine, Sparkles, Timer } from "lucide-react";
import { loadCatalog } from "@/lib/pyq/collect";
import { PYQ_SYNC_EVENT, readLocal } from "@/lib/pyq/sync";
import { AskDemo, DrawDemo, GradeDemo, LectureDemo, ModeDemo, SolutionDemo, WeekDemo, type WeekCount } from "./pyq/feature-demos";
import { describeAttempt } from "./pyq/pyq-progress-card";
import { useSeen } from "./reveal";

/** Counted from the site's own data when it is built. */
export type PyqFacts = { papers: number; courses: number; solutions: number; keyed: number; lectures: number; codes: string[]; sample: { code: string; name: string; weeks: WeekCount[] } };
/** 1742 becomes "1,700+". */
export const rounded = (count: number) => `${(Math.floor(count / 100) * 100).toLocaleString("en-IN")}+`;

const STAY = 8000;

/** One feature at a time: the open one tells its story and shows a small live picture, then hands over to the next. */
export function LandingFeatures({ pyq }: { pyq: PyqFacts }) {
  const { code, name, weeks } = pyq.sample;
  const items: { title: string; text: string; href: string; go: string; icon: typeof Timer; demo: ReactNode }[] = [
    { title: "Past papers, solved", text: `${rounded(Math.max(2100, pyq.papers))} papers from ${pyq.courses} courses, with answers and step-by-step solutions for ${rounded(Math.max(39200, pyq.keyed))} questions.`, href: "/practice", go: "Open past papers", icon: BookOpenCheck, demo: <SolutionDemo /> },
    { title: "Week wise PYQs", text: `Past questions sorted by week and topic. Revise week 3 with only week 3 questions. Shown: ${name}.`, href: `/practice/?code=${code}&exam=weekwise`, go: "See a course by week", icon: CalendarRange, demo: <WeekDemo weeks={weeks} /> },
    { title: "Learn, or sit the exam", text: "Learning mode checks each answer at once. Exam mode runs the clock and gives a score at the end.", href: "/practice", go: "Pick a paper", icon: Timer, demo: <ModeDemo /> },
    { title: "Ask AI", text: "Stuck on a question? Ask about it in English or Hinglish. Free with Google sign-in, 20 questions a day.", href: "/practice", go: "Try it on a question", icon: Sparkles, demo: <AskDemo /> },
    { title: "Draw and rough sheet", text: "Write on the question itself or on a rough sheet. It is still there when you come back.", href: "/practice", go: "Start writing", icon: PencilLine, demo: <DrawDemo /> },
    { title: "Lectures and notes", text: `${rounded(pyq.lectures)} lectures by week, with your progress, syllabus and the best resources for each course.`, href: "/courses", go: "Browse courses", icon: Clapperboard, demo: <LectureDemo /> },
    { title: "Grades and degree plan", text: "See the marks you still need for the grade you want, and what is left of your degree.", href: "/tools/calculator", go: "Open the calculator", icon: GraduationCap, demo: <GradeDemo /> },
  ];
  const [box, seen] = useSeen<HTMLElement>("0px 0px -25% 0px");
  const [at, setAt] = useState(0);
  const [visible, setVisible] = useState(false);
  /** Waits while the pointer or keyboard is on the list; the button stops it for good. */
  const [rest, setRest] = useState(false);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [auto, setAuto] = useState(false);
  useEffect(() => { setAuto(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => {
    if (!box.current) return;
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [box]);
  const moving = auto && visible && !rest && !hover && !stopped;
  return (
    <section ref={box} aria-labelledby="home-features"
      onFocus={(event) => setRest(event.target.matches(":focus-visible"))} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setRest(false); }}>
      <h2 id="home-features" className="landing-section-title">What you can do here</h2>
      {auto && <button type="button" aria-pressed={stopped} onClick={() => setStopped((value) => !value)} className="mt-2 min-h-8 rounded-full border border-line bg-surface px-3 text-xs text-muted hover:text-ink">{stopped ? "Resume slideshow" : "Pause slideshow"}</button>}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
        <ul onPointerEnter={(event) => { if (event.pointerType === "mouse") setHover(true); }} onPointerLeave={() => setHover(false)} onPointerDown={(event) => { if (event.pointerType !== "mouse") setStopped(true); }}>
          {items.map((item, i) => {
            const open = i === at, Icon = item.icon;
            return (
              <li key={item.title} className={`feature-row relative border-line ${i ? "border-t" : ""}`}>
                <h3 className="font-sans">
                  <button type="button" id={`feature-${i}`} aria-expanded={open} aria-controls={`feature-panel-${i}`} onClick={() => setAt(i)}
                    className={`flex min-h-14 w-full items-center gap-3 py-2 text-left text-base transition-colors duration-300 lg:text-lg ${open ? "font-medium text-ink" : "text-muted hover:text-ink"}`}>
                    <Icon aria-hidden="true" strokeWidth={1.6} className={`size-5 shrink-0 transition-colors duration-300 ${open ? "text-accent" : ""}`} />{item.title}
                  </button>
                </h3>
                <div id={`feature-panel-${i}`} role="region" aria-labelledby={`feature-${i}`} inert={!open} className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="max-w-md pl-8 text-sm leading-relaxed text-muted">{item.text}</p>
                    <div className="feature-stage ml-8 mt-4 grid min-h-52 place-items-center rounded-2xl p-4 lg:hidden">{open && seen && <div className="feature-in w-full max-w-sm">{item.demo}</div>}</div>
                    <Link href={item.href} className="group ml-8 inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-accent">{item.go}<ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1" /></Link>
                  </div>
                </div>
                {/* How long the open one still stays. It moves on when full. */}
                {open && auto && <span aria-hidden="true" key={at} className="feature-timer absolute inset-x-0 -top-px h-px origin-left bg-accent" style={{ animationDuration: `${STAY}ms`, animationPlayState: moving ? "running" : "paused" }} onAnimationEnd={() => setAt((at + 1) % items.length)} />}
              </li>
            );
          })}
        </ul>
        <div aria-hidden="true" className="feature-stage sticky top-24 hidden h-[26rem] place-items-center overflow-hidden rounded-[28px] p-10 lg:grid">
          {seen && <div key={at} className="feature-in w-full max-w-md [&_.text-xs]:text-sm">{items[at].demo}</div>}
        </div>
      </div>
    </section>
  );
}

/** Counts up once, the first time it is seen. */
function Count({ to, run }: { to: number; run: boolean }) {
  const [now, setNow] = useState(to);
  const from = useRef<number | null>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setNow(to); return; }
    if (!run) { setNow(0); return; }
    const begin = from.current ?? 0, start = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      const t = Math.min(1, (time - start) / 1600), value = Math.round(begin + (to - begin) * (1 - (1 - t) ** 4));
      from.current = value;
      setNow(value);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, to]);
  return <span className="tabular-nums">{now.toLocaleString("en-IN")}+</span>;
}

/** Site numbers. Visits come from the visit counter, rounded down to full thousands. */
export function LandingStats({ pyq }: { pyq: PyqFacts }) {
  const [box, seen] = useSeen<HTMLElement>("0px 0px -15% 0px");
  const [visits, setVisits] = useState(15000);
  useEffect(() => {
    const on = (event: Event) => { const live = Number((event as CustomEvent<{ visits?: number }>).detail?.visits); if (live > 15000) setVisits(Math.floor(live / 1000) * 1000); };
    window.addEventListener("companion-traffic", on);
    return () => window.removeEventListener("companion-traffic", on);
  }, []);
  const floor = (count: number) => Math.floor(count / 100) * 100;
  return (
    <section ref={box} aria-label="IITMBS in numbers" className="grid grid-cols-2 gap-x-6 gap-y-8 border-y border-line py-8 sm:py-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:items-end">
      <div className="col-span-2 lg:col-span-1">
        <p className="font-serif text-5xl leading-none tracking-tight text-accent sm:text-6xl"><Count to={visits} run={seen} /></p>
        <p className="mt-2 text-sm text-ink">visits and counting. Thank you!</p>
      </div>
      {([[Math.max(2100, floor(pyq.papers)), "past papers"], [Math.max(39200, floor(pyq.keyed)), "solved questions"], [floor(pyq.lectures), "lectures"]] as const).map(([value, label], i) => (
        <div key={label} className={i === 2 ? "max-lg:col-span-2" : ""}>
          <p className="font-serif text-3xl leading-none text-heading sm:text-4xl"><Count to={value} run={seen} /></p>
          <p className="mt-2 text-sm text-muted">{label}</p>
        </div>
      ))}
    </section>
  );
}

/** The last unfinished paper on this device. Shows nothing to someone who has not started one. */
export function ContinuePaper() {
  const [last, setLast] = useState<{ id: string; label: string; done: number; total: number } | null>(null);
  useEffect(() => {
    let live = true;
    const read = async () => {
      const open = Object.entries(readLocal().attempts)
        .filter(([, a]) => !a.submitted && Object.values(a.responses || {}).some((r) => r.optionIds?.length || r.nat))
        .sort(([, a], [, b]) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
      if (!open) { if (live) setLast(null); return; }
      const [id, attempt] = open, papers = /^(mix|review|week)-/.test(id) ? [] : await loadCatalog();
      const info = describeAttempt(id, new Map(papers.map((paper) => [paper.id, paper]))), answers = Object.values(attempt.responses || {});
      if (live) setLast(info ? { id, label: info.label, done: answers.filter((r) => r.optionIds?.length || r.nat).length, total: answers.length } : null);
    };
    void read();
    window.addEventListener(PYQ_SYNC_EVENT, read);
    return () => { live = false; window.removeEventListener(PYQ_SYNC_EVENT, read); };
  }, []);
  if (!last) return null;
  return (
    <section aria-label="Continue where you left off" className="panel relative flex flex-wrap items-center gap-x-4 gap-y-3 border-accent/40 p-4 hover:bg-hover sm:p-5">
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-xs text-muted">Continue where you left off</p>
        <p className="mt-0.5 font-medium text-ink">{last.label}</p>
        <div aria-hidden="true" className="bar-track mt-2 max-w-sm"><div className="bar-fill" style={{ width: `${(last.done / last.total) * 100}%` }} /></div>
        <p className="mt-1 text-xs text-muted">{last.done} of {last.total} answered</p>
      </div>
      <Link href={`/practice/session/?paper=${encodeURIComponent(last.id)}`} className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm text-on-accent after:absolute after:inset-0 after:content-['']">Resume</Link>
    </section>
  );
}

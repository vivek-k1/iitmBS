"use client";

import Link from "next/link";
import { PageHeading, SectionLinks, TermSource } from "./page-heading";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { SyncIndicator } from "./sync-indicator";
import { coursesByCode, endTermId, neededFinal, readMark } from "@/lib/grading";
import { decodeText } from "@/lib/utils";
import { useCompanion } from "./companion-provider";
import { assessmentLabel, assessmentToday, nextAssessment, type Assessment, type TermDates } from "@/lib/assessments";
import type { CourseSummary, GradingFile } from "@/lib/types";
import { downloadCalendar, examCalendar } from "@/lib/ics";

type ExamPart = { held: boolean; weeks?: string; mode?: string };
type TermCourse = { name: string; level: string; quiz1?: ExamPart; quiz2?: ExamPart; endterm?: ExamPart };

const PROGRAM_LEVEL: Record<string, string> = {
  Foundation: "Foundation",
  "Diploma / Programming": "Diploma",
  "Diploma / Data Science": "Diploma",
  "BSc / BS": "Degree",
  "BS elective": "Degree",
  "PG Diploma": "PG Diploma",
  MTech: "MTech",
};

const LEVEL_ORDER = ["Foundation", "Diploma", "Degree", "PG Diploma", "MTech"];

const SECTION_LEVEL: Record<string, string> = {
  foundation: "Foundation",
  "diploma-p": "Diploma",
  "diploma-ds": "Diploma",
  bsc: "Degree",
  bs: "Degree",
  pgd: "PG Diploma",
  mtech: "MTech",
};

export function MyTerm({
  summaries,
  grading,
  dates,
  assessments,
  termCourses,
  lectureKeys,
  catalog,
}: {
  summaries: CourseSummary[];
  grading: GradingFile;
  dates: TermDates;
  assessments: Assessment[];
  termCourses: Record<string, TermCourse>;
  lectureKeys: Record<string, string[]>;
  catalog: { id: string; codes: string[] }[];
}) {
  const {
    enrollments, setEnrollments, term, user, watchedCount, ready, getScores, setScore,
    getEnrollmentStatus, getScoreStatus, subscribeToCourseSync,
  } = useCompanion();
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("All");
  const [revCode, setRevCode] = useState("");
  const [savedMarks, setSavedMarks] = useState<{ key: string; inputs: Record<string, string> }>({ key: "", inputs: {} });
  const [showAll, setShowAll] = useState(false);
  const byCode = useMemo(() => {
    const map: Record<string, CourseSummary> = {};
    summaries.forEach((s) => { map[s.code] = s; });
    return map;
  }, [summaries]);
  const formulas = useMemo(() => coursesByCode(grading), [grading]);
  const today = assessmentToday();

  // Levels come from the course catalog, so a course can sit in more than one (e.g. MLOps is a BS elective and PG Diploma core).
  const levelsByCode = useMemo(() => {
    const map: Record<string, string[]> = {};
    catalog.forEach((section) => {
      const name = SECTION_LEVEL[section.id];
      if (!name) return;
      section.codes.forEach((code) => { map[code] = map[code] || []; if (!map[code].includes(name)) map[code].push(name); });
    });
    // The term circular also says which BS level a course runs under (e.g. MLOps is a Degree course there).
    Object.entries(termCourses).forEach(([code, info]) => {
      const name = ["Foundation", "Diploma", "Degree"].find((lv) => info.level?.endsWith(lv));
      if (!name || !map[code] || map[code].includes(name)) return;
      map[code].push(name);
      map[code].sort((x, y) => LEVEL_ORDER.indexOf(x) - LEVEL_ORDER.indexOf(y));
    });
    return map;
  }, [catalog, termCourses]);
  const levelsOf = (code: string) => levelsByCode[code] || [PROGRAM_LEVEL[byCode[code].program] || "Degree"];
  const levelOf = (code: string) => levelsOf(code)[0];
  // Only the courses running this term (from the term circular) unless "Show all courses" is ticked.
  const inTerm = Object.keys(termCourses).length > 0;
  const pickable = summaries.map((s) => s.code)
    .filter((code, i, arr) => arr.indexOf(code) === i)
    .filter((code) => showAll || !inTerm || termCourses[code] || enrollments.includes(code))
    .sort((x, y) => LEVEL_ORDER.indexOf(levelOf(x)) - LEVEL_ORDER.indexOf(levelOf(y)) || x.localeCompare(y));
  const levels = ["All", ...LEVEL_ORDER.filter((name) => pickable.some((code) => levelsOf(code).includes(name)))];
  const filtered = pickable.filter((code) => {
    const name = `${code} ${decodeText(byCode[code].title)}`.toLowerCase();
    if (level !== "All" && !levelsOf(code).includes(level)) return false;
    return !q || name.includes(q.toLowerCase());
  });

  const gradedPicked = enrollments.filter((code) => formulas[code]);
  const activeCode = gradedPicked.includes(revCode) ? revCode : gradedPicked[0] || "";
  const enrollmentStatus = useSyncExternalStore(subscribeToCourseSync, getEnrollmentStatus, () => "local" as const);
  const scoreStatus = useSyncExternalStore(subscribeToCourseSync, () => getScoreStatus(activeCode), () => "local" as const);
  const markKey = `${user?.id ?? "guest"}:${activeCode}`;
  const marks = savedMarks.key === markKey ? savedMarks.inputs : {};
  const active = formulas[activeCode];
  const finalId = active ? endTermId(active) : null;
  const finalLabel = active?.inputs.find((input) => input.id === finalId)?.label;
  const targetInputs = active?.inputs.filter((input) => input.id !== finalId && !input.bonus) || [];
  const targetMarks = targetInputs.map((input) => [input.id, readMark(marks[input.id] || "", input.max ?? 100)] as const);
  const invalidMarks = targetMarks.some(([, mark]) => mark === null);
  const hasBlankMarks = targetInputs.some((input) => !marks[input.id]?.trim());

  useEffect(() => {
    if (!activeCode) return;
    let cancelled = false;
    getScores(activeCode).then((saved) => {
      if (cancelled || !saved) return;
      const next: Record<string, string> = {};
      Object.entries(saved).forEach(([k, v]) => { next[k] = String(v); });
      setSavedMarks((current) => ({ key: markKey, inputs: { ...next, ...(current.key === markKey ? current.inputs : {}) } }));
    });
    return () => { cancelled = true; };
  }, [activeCode, getScores, markKey]);

  if (!ready) return <p className="text-sm text-muted">Loading your term…</p>;

  const targets = active && !invalidMarks ? grading.bands.map((band) => ({
    ...band,
    need: neededFinal(active, Object.fromEntries(targetMarks.map(([id, mark]) => [id, mark ?? 0])), band.min, finalId),
  })) : [];

  const chip = (on: boolean) => `rounded-full border px-3 py-1 text-sm ${on ? "border-accent bg-accent/15 text-accent" : "border-line bg-surface text-muted hover:bg-hover hover:text-ink"}`;
  const field = "rounded-lg border border-line bg-canvas px-3 text-sm text-ink";

  return (
    <div className="space-y-5">
      <PageHeading title="My courses" description={`${term} · ${enrollments.length} ${enrollments.length === 1 ? "course" : "courses"} picked. Your picks show on the home page and in My dashboard.`} />
      <SectionLinks label="My courses sections" wrap items={[
        { href: "#your-courses", label: "Your courses" },
        { href: "#add-course", label: "Add a course" },
        ...(active ? [{ href: "#score-needed", label: "Score you need" }] : []),
      ]} />
      <section id="your-courses" className="scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="text-2xl">Your courses</h2>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <SyncIndicator status={enrollmentStatus} label="Course picks sync" />
            <TermSource term={dates.term} href={dates.source} label="IITM academic calendar" />
          </div>
        </div>
        {enrollments.length > 0 && term === dates.term && examCalendar(assessments, enrollments, term, today) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <button type="button" className="rounded-full border border-line px-3 py-1 text-sm hover:bg-hover" onClick={() => downloadCalendar(examCalendar(assessments, enrollments, term, today), `IITM exams ${term}.ics`)}>Add exams to my calendar</button>
            <span className="text-xs text-muted">An .ics file for Google Calendar, Outlook or Apple Calendar, with your courses&apos; remaining exam days.</span>
          </div>
        )}
        {enrollments.length === 0 ? (
          <div className="panel mt-3 p-5 text-sm text-muted">No courses picked yet. Add the courses you are taking this term from the list below.</div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.map((code) => {
              const course = byCode[code];
              const info = termCourses[code];
              const next = nextAssessment(assessments, [code], today);
              const weeks = next?.part ? info?.[next.part]?.weeks : undefined;
              const done = course ? watchedCount(code, lectureKeys[code] || []) : 0;
              const total = course?.lectureCount || 0;
              const pct = total ? Math.round((done / total) * 100) : 0;
              return (
                <article key={code} className="panel flex flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="mono text-xs text-accent">{code}</p>
                      <Link href={course ? `/courses/${course.stem}` : "/courses"} className="font-medium text-ink hover:text-accent">{course ? decodeText(course.title) : info?.name || code}</Link>
                    </div>
                    <button type="button" className="shrink-0 rounded-full px-2 py-0.5 text-xs text-muted hover:bg-hover hover:text-ink" onClick={() => setEnrollments(enrollments.filter((c) => c !== code))} aria-label={`Remove ${code}`}>Remove</button>
                  </div>
                  {course && total > 0 && (
                    <div className="mt-3">
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
                      <p className="mono mt-1 text-xs text-muted">{done} / {total} lectures watched</p>
                    </div>
                  )}
                  <p className="mt-2 text-sm text-muted">{next ? `${assessmentLabel(next)}${weeks ? ` · ${weeks}` : ""}` : info && term !== dates.term ? "Check the academic calendar for dates." : info ? "No exams left this term." : "Not in this term's exam circular."}</p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section id="add-course" className="scroll-mt-24">
        <h2 className="text-2xl">Add a course</h2>
        {inTerm && <p className="mt-1 text-sm text-muted">{showAll ? "All courses in the programme." : `Courses running in ${term}.`}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Code or name" aria-label="Find a course" className={`h-9 w-full sm:w-64 ${field} rounded-full`} />
          {levels.map((name) => <button key={name} type="button" aria-pressed={level === name} onClick={() => setLevel(name)} className={chip(level === name)}>{name}</button>)}
          {inTerm && (
            <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-muted"><input type="checkbox" checked={showAll} onChange={(e) => { setShowAll(e.target.checked); if (!e.target.checked) setLevel("All"); }} className="accent-[var(--accent)]" /> Show all courses</label>
          )}
        </div>
        <ul className="panel mt-3 grid max-h-[28rem] overflow-auto md:grid-cols-2 md:gap-x-6 md:px-2">
          {filtered.length === 0 && <li className="px-4 py-3 text-sm text-muted md:col-span-2">No course matches.</li>}
          {filtered.map((code) => {
            const on = enrollments.includes(code);
            return (
              <li key={code} className="border-b border-line">
                <button type="button" onClick={() => setEnrollments(on ? enrollments.filter((c) => c !== code) : [...enrollments, code])} aria-pressed={on} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-hover">
                  <span className="mono w-16 shrink-0 text-xs text-accent">{code}</span>
                  <span className="min-w-0 flex-1">{decodeText(byCode[code].title)}</span>
                  <span className="hidden text-xs text-muted sm:inline">{levelsOf(code).join(" · ")}</span>
                  <span className={`w-16 shrink-0 rounded-full border px-2 py-0.5 text-center text-xs ${on ? "border-accent text-accent" : "border-line text-muted"}`}>{on ? "Added ✓" : "Add"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {active && (
        <section id="score-needed" className="scroll-mt-24">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="text-2xl">{finalLabel ? `${finalLabel} score you need` : "Score you need"}</h2>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <SyncIndicator status={scoreStatus} label="Selected course marks sync" />
              <TermSource term={grading.term} href={grading.source.url} label="IITM grading document" />
            </div>
          </div>
          <div className="panel mt-3 p-5">
            <label className="flex flex-wrap items-center gap-2 text-sm text-muted">Course
              <select value={activeCode} onChange={(e) => setRevCode(e.target.value)} className={`h-9 min-w-0 max-w-full ${field}`}>
                {gradedPicked.map((code) => <option key={code} value={code}>{code} · {byCode[code] ? decodeText(byCode[code].title) : code}</option>)}
              </select>
            </label>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {targetInputs.map((input) => (
                <label key={input.id} className="text-xs text-muted">{input.label}
                  <input value={marks[input.id] || ""} onChange={(e) => {
                    const value = e.target.value;
                    setSavedMarks((current) => ({
                      key: markKey, inputs: { ...(current.key === markKey ? current.inputs : {}), [input.id]: value },
                    }));
                    const mark = readMark(value, input.max ?? 100);
                    if (mark !== null) setScore(active.code, input.id, value.trim() ? mark : undefined);
                  }} inputMode="decimal" placeholder={`0 to ${input.max ?? 100}`} aria-invalid={readMark(marks[input.id] || "", input.max ?? 100) === null || undefined} className={`mt-1 h-9 w-full ${field} aria-[invalid=true]:border-accent`} />
                </label>
              ))}
            </div>
            {invalidMarks ? <p className="mt-4 text-sm text-muted">Correct the highlighted marks to see your targets.</p> : (
              <div className="mt-4">
                {hasBlankMarks && <p className="text-xs text-muted">Targets assume 0 for blank marks.</p>}
                <ul className="text-sm">
                  {targets.map((band) => (
                    <li key={band.grade} className="flex justify-between gap-4 border-b border-line py-2">
                      <span>{band.grade} <span className="text-muted">· {band.min}+</span></span>
                      <span className="mono">{band.need == null ? "Not reachable" : `${band.need} or more`}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-3 text-xs text-muted">Targets leave out bonus marks and assume you meet attendance and other eligibility rules.</p>
          </div>
        </section>
      )}
      {enrollments.length > 0 && !active && (
        <p id="score-needed" className="scroll-mt-24 text-sm text-muted">The score-you-need calculator appears here for picked courses that have a grading formula.</p>
      )}
    </div>
  );
}

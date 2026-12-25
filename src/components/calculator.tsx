"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { calculateGrade, readMark } from "@/lib/grading";
import { PageHeading, TermSource } from "./page-heading";
import type { GradeCourse, GradingFile } from "@/lib/types";

function averageBest(scores: number[], count: number) {
  return [...scores].sort((a, b) => b - a).slice(0, count).reduce((sum, score) => sum + score, 0) / count;
}

function formatMark(mark: number) {
  return (Math.round(mark * 100) / 100).toString();
}

type MarksDraft = { values: Record<string, string>; weekly: string[] };
const EMPTY_DRAFT: MarksDraft = { values: {}, weekly: [] };
const MARKS_KEY = "companion-calc-marks";

function CourseMarks({ course, file, draft, onChange }: { course: GradeCourse; file: GradingFile; draft: MarksDraft; onChange: (draft: MarksDraft) => void }) {
  const { values, weekly } = draft;
  const weekCount = Math.max(course.weekly?.n ?? 0, course.elig?.of ?? 0);
  const weeklyScores = Array.from({ length: weekCount }, (_, index) => readMark(weekly[index] || ""));
  const filled = weekly.some((mark) => mark?.trim());
  const weeklyInvalid = weeklyScores.some((mark) => mark === null);
  const assignmentAverage = course.weekly && filled && !weeklyInvalid
    ? averageBest(weeklyScores.slice(0, course.weekly.n).map((mark) => mark ?? 0), course.weekly.best ?? course.weekly.n)
    : null;
  const eligibilityScores = course.elig ? weeklyScores.slice(0, course.elig.of) : [];
  const eligibilityAverage = course.elig && weekly.slice(0, course.elig.of).some((mark) => mark?.trim()) &&
    eligibilityScores.every((mark) => mark !== null)
    ? averageBest(eligibilityScores.map((mark) => mark ?? 0), course.elig.best)
    : null;

  const fields = course.inputs.map((input) => {
    const raw = values[input.id] || "";
    const auto = input.id === course.weekly?.gaa && !raw.trim() ? assignmentAverage : null;
    const max = input.max ?? 100;
    return {
      ...input,
      max,
      raw: auto === null ? raw : formatMark(auto),
      mark: auto ?? readMark(raw, max),
      auto: auto !== null,
    };
  });
  const invalid = weeklyInvalid || fields.some((field) => field.mark === null);
  const hasMarks = fields.some((field) => field.raw.trim());
  const result = hasMarks && !invalid ? calculateGrade(course, file, Object.fromEntries(fields.map((field) => [field.id, field.mark ?? 0]))) : null;
  const hasBonus = Boolean(course.bonusFormula) || course.inputs.some((input) => input.bonus);
  const needsConditions = result?.conditional || (eligibilityAverage !== null && eligibilityAverage < 40);

  return (
    <div className="flex flex-col gap-3">
      <section className="panel sticky top-[calc(var(--nav-h,4.25rem)+0.25rem)] z-10 flex min-w-0 flex-wrap items-center justify-between gap-2 px-3 py-2 md:static [@media(max-height:460px)]:static" aria-labelledby="calc-result-title">
        <h2 id="calc-result-title" className="text-base">Estimated result</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-live="polite">
          <p>Total score <strong className="ml-1 text-sm text-ink">{result ? formatMark(result.score) : "—"}</strong> / 100</p>
          <p>Letter grade <strong className="ml-1 text-sm text-ink">{result?.grade.grade ?? "—"}</strong>{result && <span> · {result.grade.gp} grade points</span>}</p>
        </div>
        {result && needsConditions && <p className="basis-full text-xs text-muted">Some course requirements are unmet. Check the rules below.</p>}
        {invalid && <p className="basis-full text-xs text-muted">Correct the highlighted marks to calculate an estimate.</p>}
        {hasMarks && !invalid && !result && <p className="basis-full text-xs text-muted">The formula for this course could not be calculated.</p>}
      </section>
      <section className="panel md:order-first" aria-labelledby="calc-course-title">
        <div className="panel-head flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 [&.panel-head]:px-4 [&.panel-head]:py-2.5">
          <h2 id="calc-course-title" className="text-xl">Marks</h2>
          {(filled || Object.values(values).some((mark) => mark.trim())) && <button type="button" className="-my-1.5 py-1.5 text-sm text-accent hover:underline" onClick={() => onChange(EMPTY_DRAFT)}>Clear marks</button>}
        </div>
        <div className="space-y-3 p-3 sm:px-4">
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
            {fields.map((field) => {
              const hint = field.mark === null ? `Enter a mark from 0 to ${field.max}.` : field.auto ? "Calculated from your weekly marks." : field.hint;
              return (
                <div key={field.id} className="row-span-3 grid min-w-0 grid-rows-subgrid">
                  <label htmlFor={`calc-${field.id}`} className="self-end text-sm font-medium">{field.label}</label>
                  <input
                    id={`calc-${field.id}`}
                    value={field.raw}
                    onChange={(event) => onChange({ ...draft, values: { ...values, [field.id]: event.target.value } })}
                    inputMode="decimal"
                    placeholder={`0 to ${field.max}`}
                    aria-invalid={field.mark === null || undefined}
                    aria-describedby={hint ? `calc-${field.id}-hint` : undefined}
                    className="h-10 w-full scroll-mt-44 border border-line px-2.5 text-base aria-[invalid=true]:border-accent sm:text-sm"
                  />
                  {hint && <p id={`calc-${field.id}-hint`} className="text-xs text-muted">{hint}</p>}
                </div>
              );
            })}
          </div>
          {weekCount > 0 && (
            <fieldset className="min-w-0 border-t border-line pt-2">
              <legend className="pr-2 text-sm font-medium">Weekly assignments</legend>
              {course.elig && <p className="mb-2 text-xs text-muted">Eligibility uses the best {course.elig.best} of the {course.elig.label}.</p>}
              <div className="grid grid-cols-[repeat(auto-fit,minmax(3.5rem,1fr))] gap-1.5">
                {weeklyScores.map((mark, index) => (
                  <label key={index} className="min-w-0 text-xs text-muted">
                    {course.weekly?.labels?.[index] || `W${index + 1}`}
                    <input value={weekly[index] || ""} onChange={(event) => {
                      const next = weekly.slice();
                      next[index] = event.target.value;
                      onChange({ ...draft, weekly: next });
                    }} inputMode="decimal" aria-invalid={mark === null || undefined} placeholder="0–100" className="mt-1 h-9 w-full scroll-mt-44 border border-line px-1.5 text-base text-ink aria-[invalid=true]:border-accent sm:text-sm" />
                  </label>
                ))}
              </div>
              {eligibilityAverage !== null && <p className="mt-2 text-sm text-muted">Assignment eligibility with marks entered: <strong className={eligibilityAverage >= 40 ? "text-good" : "text-ink"}>{formatMark(eligibilityAverage)} / 100</strong> · {eligibilityAverage >= 40 ? "Meets the 40 minimum" : "Below the 40 minimum"}</p>}
            </fieldset>
          )}
          <p className="text-xs text-muted">Blank marks count as zero in the estimate. Marks stay on this device.</p>
        </div>
      </section>

      <section className="panel space-y-2 p-3 sm:px-4">
        {result && hasBonus && <p className="text-xs text-muted">Before bonus: {formatMark(result.withoutBonus)}. Bonus requires a base score of {file.pass_mark} and the course pass conditions.</p>}
        {result && result.gates.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm">
            {result.gates.map((gate) => <li key={gate.label}><strong className={gate.ok ? "text-good" : "text-ink"}>{gate.ok ? "Met" : "Not met"}</strong> · {gate.label}</li>)}
          </ul>
        )}
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">Formula and course rules</summary>
          <div className="mt-2"><TermSource term={file.term} href={file.source.url} label="IITM grading document" /></div>
          <code className="mono mt-2 block break-words text-xs">T = {course.formula}{course.bonusFormula && ` + ${course.bonusFormula} (bonus)`}</code>
          {course.notes?.length ? <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">{course.notes.map((note) => <li key={note}>{note}</li>)}</ul> : null}
        </details>
      </section>
    </div>
  );
}

export function Calculator({ file, docs = [] }: { file: GradingFile; docs?: { term: string; url: string; note?: string }[] }) {
  const levels = file.levels.filter((level) => level.courses.length > 0);
  const [code, setCode] = useState("");
  const [drafts, setDrafts] = useState<Record<string, MarksDraft>>({});
  const level = levels.find((group) => group.courses.some((item) => item.code === code)) || levels[0];
  const course = level?.courses.find((item) => item.code === code) || level?.courses[0];

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(MARKS_KEY) || "{}") as Record<string, Partial<MarksDraft> | null>;
      setDrafts(Object.fromEntries(Object.entries(saved).filter(([, draft]) => draft && typeof draft.values === "object" && Array.isArray(draft.weekly))) as Record<string, MarksDraft>);
    } catch { /* start with empty marks */ }
  }, []);

  function changeMarks(next: string, draft: MarksDraft) {
    const all = { ...drafts, [next]: draft };
    if (draft === EMPTY_DRAFT) delete all[next];
    setDrafts(all);
    try { localStorage.setItem(MARKS_KEY, JSON.stringify(all)); } catch { /* the marks stay until the page closes */ }
  }

  useEffect(() => {
    function restoreCourse() {
      const hash = window.location.hash.slice(1).toUpperCase();
      try {
        setCode(hash || localStorage.getItem("companion-calc-course") || "");
      } catch {
        setCode(hash);
      }
    }
    restoreCourse();
    window.addEventListener("hashchange", restoreCourse);
    return () => window.removeEventListener("hashchange", restoreCourse);
  }, []);

  function changeCourse(next: string) {
    setCode(next);
    history.replaceState(null, "", `#${next.toLowerCase()}`);
    try { localStorage.setItem("companion-calc-course", next); } catch { /* selection still works */ }
  }

  return (
    <div>
      <PageHeading title="Grade calculator" description={<TermSource term={file.term} href={file.source.url} label="IITM grading document" />}
        actions={course && level && (
          <div className="grid w-full max-w-xl grid-cols-1 items-end gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <label className="min-w-0 text-sm font-medium">
              Level
              <select value={level.title} onChange={(event) => {
                const next = levels.find((group) => group.title === event.target.value);
                if (next) changeCourse(next.courses[0].code);
              }} className="mt-1 h-10 w-full border border-line bg-surface px-2.5 text-base shadow-sm sm:text-sm">
                {levels.map((group) => <option key={group.title} value={group.title}>{group.title}</option>)}
              </select>
            </label>
            <label className="min-w-0 text-sm font-medium">
              Course
              <span className="relative mt-1 flex min-h-10 items-center gap-2 rounded-xl border border-line bg-surface px-2.5 py-1.5 shadow-sm focus-within:ring-2 focus-within:ring-accent">
                <span aria-hidden="true" className="min-w-0 flex-1 break-words font-normal">{course.code} · {course.title}</span>
                <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0" />
                <select value={course.code} onChange={(event) => changeCourse(event.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0">
                  {level.courses.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.title}</option>)}
                </select>
              </span>
            </label>
          </div>
        )}
      />
      {course && <CourseMarks key={course.code} course={course} file={file} draft={drafts[course.code] ?? EMPTY_DRAFT}
        onChange={(draft) => changeMarks(course.code, draft)} />}
      {docs.length > 0 && (
        <section aria-labelledby="grading-docs" className="mt-8">
          <h2 id="grading-docs" className="text-xl">Grading documents by term</h2>
          <p className="mt-1 text-sm text-muted">The calculator uses the {file.term} rules. Repeating or improving a course from an older term? Check that term&apos;s official document.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {docs.map((doc) => (
              <li key={doc.term}>
                <a href={doc.url} target="_blank" rel="noreferrer" className="flex h-full flex-col rounded-xl border border-line bg-surface px-3 py-2.5 hover:border-accent hover:bg-hover">
                  <span className="text-sm font-medium text-ink">{doc.term}</span>
                  {doc.note && <span className="mt-0.5 text-xs text-muted">{doc.note}</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeading, SectionLinks } from "./page-heading";
import { SyncIndicator } from "./sync-indicator";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildCatalog, clampPlan, computePlan, currentTermIndex, EMPTY_PLAN, gradeScale, TERM_PERIODS,
  isBeforePlanStart, nptelInTerms, restoreDegreePlan, storeDegreePlan, termId, termIndex, termLabel,
  type DegreePlan, type PlanCatalogItem, type PlannerCourse, type TermRecord,
} from "@/lib/planner";
import { useCompanion } from "./companion-provider";
import { milestoneChecks, nextPlannerAction, PlannerEligibility } from "./planner-eligibility";
import { decodeText } from "@/lib/utils";
import type { DegreeFile, GradingFile } from "@/lib/types";

const LEVELS = ["Foundation", "Diploma", "Degree", "Electives", "PG"] as const;
const field = "h-9 min-w-0 max-w-full border border-line bg-surface px-2 text-sm";
const selectedButton = "border-accent bg-hover text-accent";
const defaultButton = "border-line text-muted hover:bg-hover";
export function PlannerBoard({ rules, grading, courses }: { rules: DegreeFile; grading: GradingFile; courses: PlannerCourse[] }) {
  const catalog = useMemo(() => buildCatalog(courses, rules), [courses, rules]);
  const scale = useMemo(() => gradeScale(grading), [grading]);
  const calculatorCodes = useMemo(() => new Set(grading.levels.flatMap((level) => level.courses.map((course) => course.code))), [grading]);
  const {
    getDegreePlan, setDegreePlan, user, degreePlanReady, plannerStatus, cachedDegreePlan, subscribeToPlanner,
    getGradeConflicts, resolveGradeConflict,
  } = useCompanion();
  const [plan, setPlan] = useState<DegreePlan>(EMPTY_PLAN);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const owner = user?.id ?? "guest";
  const loaded = loadedFor === owner;
  const conflicts = loaded ? getGradeConflicts() : [];
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Foundation");
  const [joiningDraft, setJoiningDraft] = useState<{ year: string; term: string } | null>(null);
  const [editTerm, setEditTerm] = useState("");
  const [transcriptTerm, setTranscriptTerm] = useState<string | null>(null);
  const [showOlder, setShowOlder] = useState(false);
  const [milestone, setMilestone] = useState<string | null>(null);
  const api = useRef(getDegreePlan);

  useEffect(() => { api.current = getDegreePlan; }, [getDegreePlan]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("companion-planner-level");
      const match = LEVELS.find((item) => item.toLowerCase() === saved?.toLowerCase());
      if (match) setLevel(match);
      setEditTerm(localStorage.getItem("companion-planner-term") || "");
    } catch { /* use the defaults */ }
  }, []);
  useEffect(() => {
    if (!degreePlanReady) return;
    let cancelled = false;
    setLoadedFor(null);
    api.current().then((saved) => {
      if (cancelled) return;
      setPlan(clampPlan(restoreDegreePlan(saved), catalog, scale.grades, rules));
      setJoiningDraft(null);
    }).catch(() => undefined).finally(() => { if (!cancelled) setLoadedFor(owner); });
    return () => { cancelled = true; };
  }, [catalog, degreePlanReady, rules, scale, owner]);

  useEffect(() => {
    if (!loaded || !user) return;
    return subscribeToPlanner(() => {
      const saved = cachedDegreePlan();
      if (saved) setPlan(clampPlan(restoreDegreePlan(saved), catalog, scale.grades, rules));
    });
  }, [cachedDegreePlan, catalog, loaded, rules, scale, subscribeToPlanner, user]);

  function update(next: DegreePlan) {
    const clamped = clampPlan(next, catalog, scale.grades, rules);
    setPlan(clamped);
    void setDegreePlan(storeDegreePlan(clamped, scale, rules), storeDegreePlan(plan, scale, rules)).catch(() => undefined);
  }

  const model = computePlan(plan, catalog, rules, scale);
  const milestones = milestoneChecks(plan, model, rules, catalog, scale.pass);
  const nextAction = nextPlannerAction(plan, model, milestones);
  const start = termIndex(plan.start);
  const current = currentTermIndex();
  const joining = joiningDraft || { year: plan.start.slice(0, 4), term: plan.start.slice(-1) };
  const lastJoiningYear = Number(termId(current + 1).slice(0, 4));
  const availableTerms = Array.from({ length: Math.max(0, Math.min(current + 2 - start, rules.eligibility.max_terms)) }, (_, index) => termId(start + index));
  const recordedTerms = Object.keys(plan.terms).sort((a, b) => termIndex(b) - termIndex(a));
  const hasGradesBeforeStart = recordedTerms.some((id) => isBeforePlanStart(id, plan.start) &&
    Object.entries(plan.terms[id]).some(([code, grade]) => !code.startsWith("_") && grade));
  const termOptions = [...new Set([...(plan.start ? availableTerms : []), ...recordedTerms])].sort((a, b) => termIndex(b) - termIndex(a));
  const activeTerm = termOptions.includes(editTerm) ? editTerm : "";
  const activeIndex = termOptions.indexOf(activeTerm);
  const hasUnassigned = Object.keys(plan.grades).length > 0 || plan.nptel > 0;
  const previousTerm = activeIndex < 0 ? undefined : termOptions[activeIndex + 1] ?? (hasUnassigned ? "" : undefined);
  const nextTerm = activeIndex < 0 ? termOptions.at(-1) : termOptions[activeIndex - 1];
  const record = plan.terms[activeTerm] || {};
  const pickedTranscript = transcriptTerm !== null && (transcriptTerm === "" || recordedTerms.includes(transcriptTerm)) ? transcriptTerm : recordedTerms[0] || "";
  const transcript = pickedTranscript ? plan.terms[pickedTranscript] || {} : plan.grades;
  const olderTerms = showOlder ? recordedTerms : recordedTerms.slice(0, 6);
  const termCount = Object.keys(record).filter((code) => !code.startsWith("_")).length;
  const termLevels = new Set(catalog.filter((item) => Object.hasOwn(record, item.c)).map((item) => {
    if (rules.foundation.includes(item.c)) return "Foundation";
    if (model.diplomaCodes.includes(item.c)) return "Diploma";
    if (rules.pg_core.includes(item.c) || rules.mtech.includes(item.c)) return "Postgraduate";
    return "Degree";
  }));
  const termCreditLimit = rules.nptel_max - plan.nptel - nptelInTerms(plan.terms) + (record._nptel || 0);
  const buckets: Record<string, PlanCatalogItem[]> = {
    Foundation: catalog.filter((c) => rules.foundation.includes(c.c)),
    Diploma: catalog.filter((c) => model.diplomaCodes.includes(c.c)),
    Degree: catalog.filter((c) => rules.degree_core.includes(c.c)),
    Electives: catalog.filter((c) => c.program === "BS elective" || rules.diploma_ds.tracks.some((track) => track.id !== plan.track && track.courses.includes(c.c))),
    PG: catalog.filter((c) => rules.pg_core.includes(c.c) || rules.pg_electives.includes(c.c) || rules.mtech.includes(c.c)),
  };

  function termCaption(id: string) {
    const number = termIndex(id) - start + 1;
    return start >= 0 && number > 0 ? `T${number} · ${termLabel(id)}` : termLabel(id);
  }

  function gradeLabel(grade?: string) {
    return grade === "" ? "Planned" : grade ?? "No grade";
  }

  function courseTitle(course: PlanCatalogItem) {
    const title = decodeText(course.t);
    const href = course.stem ? `/courses/${course.stem}` : calculatorCodes.has(course.c) ? `/tools/calculator#${course.c.toLowerCase()}` : null;
    return href ? (
      <Link href={href} title={course.stem ? undefined : "Open in Grade calculator"} className="font-medium text-heading after:absolute after:inset-0 after:rounded-[18px] after:content-['']">
        {title}
      </Link>
    ) : title;
  }

  function selectTerm(id: string) {
    setEditTerm(id);
    try { localStorage.setItem("companion-planner-term", id); } catch { /* keep the session value */ }
  }

  function resetPlan() {
    if (!window.confirm("Reset your plan? This will clear your joining term, grades, term records, diploma track, and transferred credits.")) return;
    update(EMPTY_PLAN);
    selectTerm("");
    setJoiningDraft(null);
    setTranscriptTerm(null);
    setShowOlder(false);
    setMilestone(null);
  }

  function changeJoining(year: string, term: string) {
    const id = `${year}f${term}`;
    const index = termIndex(id);
    if (index < 0 || index > current + 1) {
      setJoiningDraft({ year, term: index > current + 1 ? "" : term });
      return;
    }
    setJoiningDraft(null);
    update({ ...plan, start: id });
    selectTerm(id);
  }

  function updateTerm(record: TermRecord, grades = plan.grades) {
    if (activeTerm) update({ ...plan, grades, terms: { ...plan.terms, [activeTerm]: record } });
  }

  function setGrade(code: string, value: string) {
    const grades = { ...plan.grades };
    if (!activeTerm) {
      if (value) grades[code] = value;
      else delete grades[code];
      update({ ...plan, grades });
      return;
    }
    const next = { ...record };
    if (value === "unassigned" && grades[code]) {
      next[code] = grades[code];
      delete grades[code];
    } else if (value === "planned") next[code] = "";
    else if (value) next[code] = value;
    else delete next[code];
    updateTerm(next, grades);
  }

  return (
    <div className="space-y-4">
      <PageHeading title="Degree planner" description={rules.note} />
      {!loaded ? <p className="text-sm text-muted">Loading your planner…</p> : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Planner summary">
            <Stat label="Credits counted" value={String(model.total)} />
            <Stat label="CGPA" value={model.cgpa?.toFixed(2) ?? "-"} />
            <Stat label="Graded courses" value={String(model.gradedCount)} />
            <Stat label="Terms since joining" value={model.termsElapsed?.toString() ?? "-"} />
          </div>

          {nextAction.id ? (
            <a href={plan.start ? "#planner-eligibility" : "#planner-start"} onClick={() => { if (plan.start) setMilestone(nextAction.id); }}
              className="panel flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5 text-sm hover:bg-hover">
              <span className="font-medium text-accent">{nextAction.label}</span>
              <span className="text-muted">{nextAction.action}</span>
            </a>
          ) : <p className="text-sm text-good">{nextAction.label}</p>}

          {conflicts.length > 0 && (
            <section className="panel border-accent p-4" aria-labelledby="planner-conflicts">
              <h2 id="planner-conflicts" className="text-xl">Review grade conflicts</h2>
              <p className="mt-1 text-sm text-muted">Two devices changed the same grade. Choose a value for each grade to resume sync.</p>
              <ul className="mt-2 divide-y divide-line">
                {conflicts.map((conflict) => {
                  const course = catalog.find((item) => item.c === conflict.code);
                  return (
                    <li key={`${conflict.term}:${conflict.code}`} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <div>
                        <p className="text-sm font-medium">{conflict.code}{course && ` · ${decodeText(course.t)}`}</p>
                        <p className="text-xs text-muted">{conflict.term ? termCaption(conflict.term) : "Unassigned grades"}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={`rounded-lg border px-2.5 py-1.5 text-sm ${defaultButton}`} onClick={() => resolveGradeConflict(conflict, false)}>Keep on this device · {gradeLabel(conflict.local)}</button>
                        <button type="button" className={`rounded-lg border px-2.5 py-1.5 text-sm ${defaultButton}`} onClick={() => resolveGradeConflict(conflict, true)}>Use synced grade · {gradeLabel(conflict.remote)}</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="panel p-4" aria-labelledby="planner-terms-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="planner-terms-title" className="text-xl">Your terms</h2>
                <p className="text-sm text-muted" role="status">{activeTerm ? termCaption(activeTerm) : "Unassigned grades"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SyncIndicator status={plannerStatus} label="Planner sync" />
                <button type="button" onClick={resetPlan} className={`rounded-xl ${field} hover:bg-hover`}>Reset</button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 items-end gap-2 sm:grid-cols-3 lg:grid-cols-[1fr_1.2fr_1.4fr_auto_auto_1.2fr]" role="group" aria-label="Planner controls">
              <label className="grid min-w-0 gap-1 text-sm">Start year
                <select id="planner-start" aria-label="Year you joined" value={joining.year} onChange={(event) => changeJoining(event.target.value, joining.term)} className={`${field} scroll-mt-24`}>
                  <option value="" disabled>Year</option>
                  {Array.from({ length: lastJoiningYear - 2021 + 1 }, (_, index) => 2021 + index).map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
              <label className="grid min-w-0 gap-1 text-sm">Start term
                <select aria-label="Term you joined" value={joining.term} onChange={(event) => changeJoining(joining.year, event.target.value)} className={field}>
                  <option value="" disabled>Term</option>
                  {TERM_PERIODS.map((label, index) => <option key={label} value={index + 1} disabled={termIndex(`${joining.year}f${index + 1}`) > current + 1}>{label}</option>)}
                </select>
              </label>
              <label className="col-span-2 grid min-w-0 gap-1 text-sm sm:col-span-1">Level
                <select aria-label="Level" className={field} value={level} onChange={(event) => {
                  const next = LEVELS.find((name) => name === event.target.value);
                  if (!next) return;
                  setLevel(next);
                  try { localStorage.setItem("companion-planner-level", next); } catch { /* keep the session value */ }
                }}>
                  {LEVELS.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>
              <button type="button" disabled={previousTerm === undefined} onClick={() => { if (previousTerm !== undefined) selectTerm(previousTerm); }} className={`rounded-xl ${field} hover:bg-hover disabled:opacity-50`}>Previous</button>
              <button type="button" disabled={!nextTerm} onClick={() => { if (nextTerm) selectTerm(nextTerm); }} className={`rounded-xl ${field} hover:bg-hover disabled:opacity-50`}>Next</button>
              <label className="col-span-2 grid min-w-0 gap-1 text-sm sm:col-span-1">Term status
                <select aria-label="Term status" className={field} disabled={!activeTerm} value={activeTerm ? record._status || "study" : ""} onChange={(event) => {
                  const status = event.target.value;
                  updateTerm({ ...record, _status: status === "break" || status === "rka" ? status : undefined });
                }}>
                  <option value="" disabled>-</option>
                  <option value="study">Studying</option><option value="break">Break</option><option value="rka">RKA</option>
                </select>
              </label>
            </div>
            {hasGradesBeforeStart && <p className="mt-2 text-sm text-muted">Grades before your start term are kept in the transcript and excluded from your totals and eligibility.</p>}
            {activeTerm && termCount > rules.eligibility.courses_per_term && <p className="mt-2 text-sm text-accent">This term has {termCount} entries. The usual maximum is {rules.eligibility.courses_per_term} courses, subject to your CCC.</p>}
            {activeTerm && termLevels.size > 1 && <p className="mt-2 text-sm text-accent">This term contains courses from different levels. Check the programme progression rules before registering.</p>}
            {activeTerm && record._status && termCount > 0 && <p className="mt-2 text-sm text-muted">{record._status === "rka" ? "An RKA term" : "A break term"} still counts toward elapsed time. Check any course entries in this term.</p>}
          </section>

          <section className="space-y-2" aria-labelledby="planner-course-title">
            <h2 id="planner-course-title" className="scroll-mt-24 text-xl">Course grades</h2>
            <SectionLinks label="Planner sections" items={[
              { href: "#planner-transcript-title", label: "Grade transcript" },
              { href: "#planner-eligibility", label: "Progress & eligibility" },
            ]} />
            {level === "Diploma" && (
              <label className="panel grid max-w-lg gap-1 p-3 text-sm">Diploma in Data Science track
                <select aria-label="Diploma track" value={plan.track} onChange={(event) => update({ ...plan, track: event.target.value === "dl" ? "dl" : "ba" })} className={`${field} w-full`}>
                  {rules.diploma_ds.tracks.map((track) => <option key={track.id} value={track.id}>{track.label}</option>)}
                </select>
              </label>
            )}
            {level === "Degree" && (
              <div className="panel grid gap-2 p-3 sm:grid-cols-2">
                {activeTerm ? (
                  <label className="grid gap-1 text-sm">NPTEL credits in this term
                    <input type="number" min={0} max={termCreditLimit} value={record._nptel || 0} onChange={(event) => updateTerm({ ...record, _nptel: Math.min(termCreditLimit, Number(event.target.value)) })} className={field} />
                  </label>
                ) : (
                  <label className="grid gap-1 text-sm">Unassigned NPTEL credits
                    <input type="number" min={0} max={rules.nptel_max - nptelInTerms(plan.terms)} value={plan.nptel} onChange={(event) => update({ ...plan, nptel: Number(event.target.value) })} className={field} />
                  </label>
                )}
                <label className="grid gap-1 text-sm">Apprenticeship credits
                  <input type="number" min={0} max={rules.apprenticeship_max} value={plan.apprenticeship} onChange={(event) => update({ ...plan, apprenticeship: Number(event.target.value) })} className={field} />
                </label>
              </div>
            )}
            {(activeTerm || previousTerm !== undefined || nextTerm) && (
              <div role="group" aria-label="Grade term navigation" className="sticky top-[calc(var(--nav-h,4.25rem)+0.25rem)] z-20 flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-1 text-center md:hidden">
                <button type="button" aria-label="Previous grading term" disabled={previousTerm === undefined} onClick={() => { if (previousTerm !== undefined) selectTerm(previousTerm); }} className="inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-hover disabled:opacity-40">
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <p className="min-w-0 text-sm font-medium">{activeTerm ? termCaption(activeTerm) : "Unassigned grades"}</p>
                <button type="button" aria-label="Next grading term" disabled={!nextTerm} onClick={() => { if (nextTerm) selectTerm(nextTerm); }} className="inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-hover disabled:opacity-40">
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            )}
            <ul className="grid gap-2 md:grid-cols-2">
              {buckets[level].map((course) => {
                const value = activeTerm && Object.hasOwn(record, course.c) ? record[course.c] || "planned" : activeTerm ? "" : plan.grades[course.c] || "";
                const best = model.grades[course.c];
                return (
                  <li key={course.c} className="panel relative flex items-center gap-2 px-3 py-2 hover:bg-hover sm:gap-3">
                    <div className="min-w-0 flex-1 text-sm">
                      <span className="mono mr-2 text-xs text-accent">{course.c}</span>
                      {courseTitle(course)}
                      {model.covered[course.c] && <p className="mt-0.5 text-xs text-muted">Covered by {model.covered[course.c]} through Jan 2022. Make up {course.cr} credits with electives.</p>}
                      {activeTerm && best && best !== record[course.c] && <p className="mt-0.5 text-xs text-muted">Best recorded grade {best}</p>}
                    </div>
                    <span className="mono shrink-0 text-xs text-muted">{course.cr} cr</span>
                    <select aria-label={`Grade for ${course.c}`} value={value} onChange={(event) => setGrade(course.c, event.target.value)} className={`relative z-10 w-[5.5rem] shrink-0 scroll-mt-32 ${field}`}>
                      <option value="">-</option>
                      {activeTerm && <option value="planned">Planned</option>}
                      {activeTerm && !record[course.c] && plan.grades[course.c] && <option value="unassigned">Move {plan.grades[course.c]} here</option>}
                      {scale.grades.map((grade) => <option key={grade}>{grade}</option>)}
                    </select>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="panel p-4" aria-labelledby="planner-transcript-title">
            <h2 id="planner-transcript-title" className="scroll-mt-24 text-xl">Grade transcript</h2>
            <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Transcript terms">
              {olderTerms.map((id) => (
                <button key={id} type="button" aria-pressed={pickedTranscript === id} title={termLabel(id)} onClick={() => setTranscriptTerm(id)}
                  className={`min-h-10 rounded-lg border px-2.5 text-xs ${pickedTranscript === id ? selectedButton : defaultButton}`}>
                  {start >= 0 && termIndex(id) >= start ? `T${termIndex(id) - start + 1}` : termLabel(id)}
                </button>
              ))}
              {recordedTerms.length > 6 && <button type="button" className="px-2 text-xs text-muted" onClick={() => {
                if (showOlder && !recordedTerms.slice(0, 6).includes(pickedTranscript)) setTranscriptTerm(recordedTerms[0]);
                setShowOlder(!showOlder);
              }}>{showOlder ? "Fewer terms" : "Older terms"}</button>}
              <button type="button" aria-pressed={!pickedTranscript} onClick={() => setTranscriptTerm("")}
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${!pickedTranscript ? selectedButton : defaultButton}`}>Unassigned grades</button>
            </div>
            {pickedTranscript && <h3 className="mt-2 text-lg">{termCaption(pickedTranscript)}{isBeforePlanStart(pickedTranscript, plan.start) && <span className="ml-2 text-xs text-muted">Before start term</span>}</h3>}
            <ul className="mt-2 divide-y divide-line text-sm">
              {catalog.filter((course) => Object.hasOwn(transcript, course.c)).map((course) => (
                <li key={course.c} className="relative flex justify-between gap-2 py-1.5">
                  <span><span className="mono mr-2 text-xs text-muted">{course.c}</span>{courseTitle(course)}</span>
                  <span className="shrink-0">{transcript[course.c] || "Planned"}</span>
                </li>
              ))}
            </ul>
            {!Object.keys(transcript).some((code) => !code.startsWith("_")) && <p className="mt-2 text-sm text-muted">No course entries in this record.</p>}
            {pickedTranscript && (transcript as TermRecord)._status && <p className="mt-1 text-xs text-muted">Term status · {(transcript as TermRecord)._status === "rka" ? "RKA" : "Break"}</p>}
            {pickedTranscript && Boolean((transcript as TermRecord)._nptel) && <p className="mt-1 text-xs text-muted">NPTEL credits · {(transcript as TermRecord)._nptel}</p>}
          </section>

          <PlannerEligibility model={model} rules={rules} scale={scale} milestones={milestones}
            selected={milestone ?? nextAction.id ?? "mtech"} onSelect={setMilestone} />
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="panel p-3"><p className="text-xs text-muted">{label}</p><p className="font-serif text-2xl">{value}</p></div>;
}

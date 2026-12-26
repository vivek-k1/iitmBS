"use client";

import Link from "next/link";
import { SiteLink } from "./site-link";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeading, TermSource } from "./page-heading";
import { useEffect, useMemo, useState } from "react";
import { buildCatalog, clampPlan, computePlan, EMPTY_PLAN, gradeScale, restoreDegreePlan, termIndex, termLabel, type DegreePlan, type PlannerCourse } from "@/lib/planner";
import { slugOf } from "@/lib/lectures";
import { assessmentToday, nextAssessment, type Assessment } from "@/lib/assessments";
import { decodeText } from "@/lib/utils";
import { useCompanion } from "./companion-provider";
import { NotesProgressCard } from "./notes/notes-progress-card";
import { PyqProgressCard } from "./pyq/pyq-progress-card";
import type { NoteSet } from "@/lib/notes";
import type { DegreeFile, GradingFile } from "@/lib/types";

type Row = PlannerCourse & { stem: string };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function shortDate(iso: string) {
  const [, m, d] = iso.split("-");
  return m && d ? `${Number(d)} ${MONTHS[Number(m) - 1] || m}` : iso;
}

export function MyDashboard({
  rules,
  grading,
  courses,
  lectures,
  dates,
  assessments,
  notes,
}: {
  rules: DegreeFile;
  grading: GradingFile;
  courses: Row[];
  lectures: { code: string; keys: string[] }[];
  dates: { term: string; source: string; items: { date: string; end?: string; title: string }[] };
  assessments: Assessment[];
  notes: NoteSet[];
}) {
  const { enabled, ready, user, profile, signIn, enrollments, watchedCount, isDone, getDegreePlan, degreePlanReady, client } = useCompanion();
  const [savedSuggestions, setSuggestions] = useState<{ owner: string; items: Suggestion[] } | null>(null);
  const [openTerms, setOpenTerms] = useState<Record<string, boolean>>({});
  const catalog = useMemo(() => buildCatalog(courses, rules), [courses, rules]);
  const scale = useMemo(() => gradeScale(grading), [grading]);
  const [savedPlan, setPlan] = useState<{ owner: string; plan: DegreePlan } | null>(null);
  const owner = user?.id;
  const plan = savedPlan && savedPlan.owner === owner ? savedPlan.plan : EMPTY_PLAN;
  const suggestions = savedSuggestions && savedSuggestions.owner === owner ? savedSuggestions.items : [];
  const byCode = useMemo(() => {
    const map: Record<string, Row> = {};
    courses.forEach((c) => { map[c.code] = c; });
    return map;
  }, [courses]);
  const keysByCode = useMemo(() => {
    const map: Record<string, string[]> = {};
    lectures.forEach((l) => { map[l.code] = l.keys; });
    return map;
  }, [lectures]);

  useEffect(() => {
    if (!degreePlanReady || !owner) return;
    let cancelled = false;
    getDegreePlan().then((saved) => {
      if (!cancelled) setPlan({ owner, plan: clampPlan(restoreDegreePlan(saved), catalog, scale.grades, rules) });
    });
    return () => { cancelled = true; };
  }, [catalog, degreePlanReady, getDegreePlan, owner, rules, scale.grades]);

  useEffect(() => {
    if (!client || !owner) return;
    let stop = false;
    client.from("suggestions").select("id, course_code, kind, payload, status, review_note, created_at")
      .eq("user_id", owner).order("created_at", { ascending: false }).limit(20)
      .then(({ data }) => { if (!stop) setSuggestions({ owner, items: (data || []) as Suggestion[] }); });
    return () => { stop = true; };
  }, [client, owner]);

  if (!ready) return <p className="text-sm text-muted">Loading your dashboard…</p>;

  if (!enabled || !user) {
    return (
      <div>
        <PageHeading title="My dashboard" />
        <div className="panel mt-6 max-w-xl p-5">
          <p className="text-sm text-muted">
            {enabled ? "Sign in with Google to see your progress, grades and credits in one place." : "Sign-in is not switched on for this copy of the site."}
          </p>
          {enabled && <button type="button" onClick={signIn} className="mt-4 rounded-full bg-accent px-5 py-2 text-sm text-on-accent">Sign in with Google</button>}
        </div>
        {/* Papers started on this device show without an account too. */}
        <div className="mt-8"><PyqProgressCard /></div>
      </div>
    );
  }

  const model = computePlan(plan, catalog, rules, scale);
  const today = assessmentToday();
  const upcoming = dates.items.filter((item) => (item.end || item.date) >= today);
  // Only exams of the courses picked in My courses; programming exams only for courses with an OPPE.
  const nextExam = nextAssessment(assessments, enrollments, today);
  const examCodes = nextExam ? nextExam.codes.filter((code) => enrollments.includes(code)) : [];
  const daysTo = nextExam ? Math.round((Date.parse(nextExam.date) - Date.parse(today)) / 86400000) : null;
  const examWhen = daysTo == null ? "" : daysTo < 0 ? `on now, until ${shortDate(nextExam!.end || nextExam!.date)}` : daysTo === 0 ? "today" : daysTo === 1 ? "tomorrow" : `in ${daysTo} days`;
  const examSub = nextExam
    ? `${nextExam.programmingQuiz ? `${nextExam.title} · check your slot` : nextExam.title} · ${examWhen}${examCodes.length ? ` · ${examCodes.join(", ")}` : ""}`
    : enrollments.length ? "No exams left for your courses" : "Pick your courses to see their exams";
  const nextMilestone = rules.milestones.find((m) => !model.flags[m.id as keyof typeof model.flags]);
  const exitPct = nextMilestone?.credits ? Math.min(100, Math.round((model.total / nextMilestone.credits) * 100)) : 100;
  const name = profile?.display_name || (user.user_metadata?.full_name as string | undefined) || user.email || "";
  const current = enrollments.filter((code) => byCode[code]);
  const credit = (code: string) => catalog.find((c) => c.c === code)?.cr || 0;
  const titleOf = (code: string) => decodeText(catalog.find((c) => c.c === code)?.t || byCode[code]?.title || code);
  const stemOf = (code: string) => byCode[code]?.stem || catalog.find((c) => c.c === code)?.stem;
  const isOpen = (id: string, first: boolean) => openTerms[id] ?? first;
  const toggleTerm = (id: string, first: boolean) => setOpenTerms((cur) => ({ ...cur, [id]: !(cur[id] ?? first) }));

  // Term-by-term record from the planner, newest first, plus any grades not yet placed in a term.
  const termRows = Object.keys(plan.terms).filter((id) => termIndex(id) >= 0).sort((x, y) => termIndex(y) - termIndex(x)).map((id) => {
    const rec = plan.terms[id];
    const items = Object.entries(rec).filter(([k, v]) => !k.startsWith("_") && typeof v === "string").map(([code, grade]) => ({ code, grade: grade as string }));
    let pts = 0; let cr = 0;
    items.forEach(({ code, grade }) => { if (scale.gp[grade] != null) { pts += scale.gp[grade] * credit(code); cr += credit(code); } });
    return { id, status: rec._status || "study", items, gpa: cr ? pts / cr : null, nptel: Number(rec._nptel) || 0 };
  }).filter((row) => row.items.length || row.status !== "study" || row.nptel);
  const unplaced = Object.entries(plan.grades).filter(([code]) => !termRows.some((row) => row.items.some((it) => it.code === code)));

  return (
    <div className="space-y-10">
      <PageHeading title="My dashboard" description={`${name ? `Signed in as ${name}. ` : ""}Your courses, progress and grades in one place.`} actions={
        <div className="flex flex-wrap gap-2">
          <SiteLink href="/tools/my-term" className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm hover:bg-hover">Edit my courses</SiteLink>
          <Link href="/tools/planner" className="rounded-full bg-accent px-3.5 py-1.5 text-sm text-on-accent">Open planner</Link>
        </div>
      } />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Credits counted" value={String(model.total)} sub={nextMilestone?.credits ? (nextMilestone.credits > model.total ? `${nextMilestone.credits - model.total} more for ${nextMilestone.label}` : `Credits met for ${nextMilestone.label}`) : undefined} />
        <Stat label="CGPA" value={model.cgpa == null ? "-" : model.cgpa.toFixed(2)} sub={model.gradedCount ? `From ${model.gradedCount} graded ${model.gradedCount === 1 ? "course" : "courses"}` : "Add grades in the planner"} />
        <div className="panel p-4">
          <p className="text-xs text-muted">Next exit</p>
          <p className="mt-1 font-serif text-lg leading-tight sm:text-xl">{nextMilestone?.label || "All exits reached"}</p>
          <div className="mt-2 bar-track"><div className="bar-fill" style={{ width: `${exitPct}%` }} /></div>
        </div>
        <Stat label="Next exam" value={nextExam ? (daysTo != null && daysTo < 0 ? "Now" : shortDate(nextExam.date)) : "-"} sub={examSub}
          source={<TermSource term={nextExam?.title.match(/^(.+?) term:/)?.[1] || dates.term} href={dates.source} label="IITM academic calendar" />} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section>
          <h2 className="text-2xl">This term</h2>
          {current.length === 0 ? (
            <div className="panel mt-3 p-5 text-sm text-muted">No courses picked for this term. <SiteLink href="/tools/my-term" className="text-accent hover:underline">Pick your courses</SiteLink> to see your progress here.</div>
          ) : (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {current.map((code) => {
                const row = byCode[code];
                const keys = keysByCode[code] || [];
                const done = watchedCount(code, keys);
                const percent = keys.length ? Math.round((done / keys.length) * 100) : 0;
                const nextKey = keys.find((key) => !isDone(code, key));
                return (
                  <article key={code} className="panel relative flex flex-col p-4 hover:bg-hover">
                    <p className="mono text-xs text-accent">{code}</p>
                    <Link href={`/courses/${row.stem}${nextKey ? `#${slugOf(nextKey)}` : ""}`} className="font-medium text-ink after:absolute after:inset-0 after:rounded-[18px] after:content-['']">{decodeText(row.title)}</Link>
                    <div className="mt-auto pt-3">
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${percent}%` }} /></div>
                      <p className="mono mt-1 text-xs text-muted">{done} of {keys.length} lectures · {nextKey ? "Continue" : "All watched"}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
        <section>
          <h2 className="text-2xl">Coming up</h2>
          <ul className="panel mt-3 divide-y divide-line px-4">
            {upcoming.slice(0, 5).map((item) => (
              <li key={item.date + item.title} className="flex gap-3 py-2.5 text-sm">
                <span className="mono w-14 shrink-0 text-xs leading-5 text-muted">{shortDate(item.date)}</span>
                <span className="leading-5">{item.title}</span>
              </li>
            ))}
            {upcoming.length === 0 && <li className="py-3 text-sm text-muted">No dates left this term.</li>}
          </ul>
        </section>
      </div>

      <NotesProgressCard sets={notes} />

      <PyqProgressCard />

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl">Grades by term</h2>
          <Link href="/tools/planner" className="text-sm text-accent hover:underline">Edit in planner</Link>
        </div>
        {termRows.length === 0 && unplaced.length === 0 && !plan.nptel ? (
          <div className="panel mt-3 p-5 text-sm text-muted">No grades yet. Add your terms and grades in the <Link href="/tools/planner" className="text-accent hover:underline">planner</Link>.</div>
        ) : (
          <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
            {termRows.map((row, index) => {
              const open = isOpen(row.id, index === 0);
              const summary = row.status === "rka" ? "RKA" : row.status === "break" ? "Break" : row.gpa != null ? `GPA ${row.gpa.toFixed(2)}` : "";
              return (
                <div key={row.id} className="panel overflow-hidden">
                  <h3 className="text-lg">
                    <button type="button" onClick={() => toggleTerm(row.id, index === 0)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-hover">
                    <span>{termLabel(row.id)}</span>
                    <span className="flex items-center gap-2">
                      <span className="mono text-xs text-muted">{summary}</span>
                      <ChevronDown aria-hidden="true" className={`size-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
                    </span>
                  </button>
                  </h3>
                  {open && (row.items.length > 0 || row.nptel > 0) && (
                    <div className="px-4 pb-3">
                      {row.items.length > 0 && (
                        <ul className="text-sm">
                          {row.items.map(({ code, grade }) => <CourseLine key={code} code={code} title={titleOf(code)} stem={stemOf(code)} grade={grade} />)}
                        </ul>
                      )}
                      {row.nptel > 0 && <p className="mt-2 text-xs text-muted">NPTEL · {row.nptel} credits</p>}
                    </div>
                  )}
                </div>
              );
            })}
            {(unplaced.length > 0 || (plan.nptel > 0 && termRows.every((row) => !row.nptel))) && (() => {
              const open = isOpen("_unplaced", termRows.length === 0);
              return (
                <div className="panel overflow-hidden">
                  <h3 className="text-lg">
                    <button type="button" onClick={() => toggleTerm("_unplaced", termRows.length === 0)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-hover">
                    <span>Not placed in a term</span>
                    <ChevronDown aria-hidden="true" className={`size-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  </h3>
                  {open && (
                    <div className="px-4 pb-3">
                      <ul className="text-sm">
                        {unplaced.map(([code, grade]) => <CourseLine key={code} code={code} title={titleOf(code)} stem={stemOf(code)} grade={grade} />)}
                      </ul>
                      {plan.nptel > 0 && <p className="mt-2 text-xs text-muted">NPTEL · {plan.nptel} credits</p>}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </section>

      {suggestions.length > 0 && (
        <section>
          <h2 className="text-2xl">My suggestions</h2>
          <ul className="panel mt-3 divide-y divide-line px-4">
            {suggestions.map((row) => {
              const stem = row.course_code.toLowerCase();
              const label = row.payload?.label || row.payload?.url || "Suggestion";
              const state = SUGGESTION_STATE[row.status] || SUGGESTION_STATE.pending;
              return (
                <li key={row.id} className="relative grid grid-cols-[auto_auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 py-3 hover:bg-hover md:grid-cols-[4rem_minmax(0,1fr)_auto_auto]">
                  <span className="mono w-16 shrink-0 text-xs text-accent">{row.course_code}</span>
                  <Link href={`/courses/${stem}/#resources`} className="col-span-full row-start-1 min-w-0 text-sm [overflow-wrap:anywhere] after:absolute after:inset-0 md:col-span-1 md:row-auto">
                    {row.kind === "broken_link" ? "Broken link: " : ""}{label}
                  </Link>
                  <span className="mono shrink-0 text-xs text-muted">{shortDate(row.created_at.slice(0, 10))}</span>
                  <span className="justify-self-end text-xs" style={state.color ? { color: state.color } : undefined}>{state.label}</span>
                  {row.status === "rejected" && row.review_note && <p className="col-span-full text-xs text-muted [overflow-wrap:anywhere] md:pl-[4.75rem]">{row.review_note}</p>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

type Suggestion = {
  id: string;
  course_code: string;
  kind: string;
  payload: { label?: string; url?: string } | null;
  status: string;
  review_note: string | null;
  created_at: string;
};

const SUGGESTION_STATE: Record<string, { label: string; color?: string }> = {
  pending: { label: "Waiting for review" },
  approved: { label: "Approved", color: "var(--good)" },
  merged: { label: "Added to the site", color: "var(--good)" },
  rejected: { label: "Not added", color: "var(--amber)" },
};

function CourseLine({ code, title, stem, grade }: { code: string; title: string; stem?: string; grade: string }) {
  const body = (
    <>
      <span className="mono w-16 shrink-0 text-xs text-accent">{code}</span>
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{title}</span>
      <span className="mono shrink-0 text-xs" style={grade === "U" ? { color: "var(--amber)" } : undefined}>{grade === "planned" ? "Planned" : grade}</span>
    </>
  );
  return (
    <li className="border-t border-line">
      {stem ? (
        <Link href={`/courses/${stem}`} className="-mx-2 flex items-baseline gap-3 rounded-md px-2 py-1.5 hover:bg-hover">{body}</Link>
      ) : (
        <div className="flex items-baseline gap-3 py-1.5">{body}</div>
      )}
    </li>
  );
}

function Stat({ label, value, sub, source }: { label: string; value: string; sub?: string; source?: ReactNode }) {
  return (
    <div className="panel p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-serif text-2xl leading-none sm:text-3xl">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted [overflow-wrap:anywhere]">{sub}</p>}
      {source && <div className="mt-1">{source}</div>}
    </div>
  );
}

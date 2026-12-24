"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { PracticeTools } from "./practice-tools";
import { useCompanion } from "@/components/companion-provider";
import { syncPyq } from "@/lib/pyq/sync";
import { PageHeading } from "@/components/page-heading";
import { examLabel } from "@/lib/pyq/types";
import { byNewest, examsOf, PaperList, usePyqCatalog } from "./paper-list";
import { WeekList } from "./week-list";
import { loadWeeks, type CourseWeeks } from "@/lib/pyq/weeks";

export type PracticeLink = { label: string; url: string; desc?: string; auth?: string };
export type PracticeCourse = { code: string; stem: string; name: string; links: PracticeLink[] };
export type PracticeLevel = { id: string; label: string; codes: string[] };

const WEEKWISE = "weekwise";

const DESCRIPTION = "Timed past papers and question-by-question practice, with answer keys where available.";

function writeUrl(code: string, exam: string) {
  const params = new URLSearchParams(window.location.search);
  if (code) params.set("code", code); else params.delete("code");
  if (exam) params.set("exam", exam); else params.delete("exam");
  const query = params.toString();
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
}

export function PracticeLibrary({ courses, levels }: { courses: Record<string, PracticeCourse>; levels: PracticeLevel[] }) {
  const [catalogRetry, setCatalogRetry] = useState(0);
  const catalog = usePyqCatalog(catalogRetry);
  const papers = catalog || null;
  const { client, user } = useCompanion();
  useEffect(() => { void syncPyq(client, user?.id); }, [client, user?.id]);
  const [level, setLevel] = useState("");
  const [code, setCode] = useState("");
  const [exam, setExam] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!papers || ready) return;
    const params = new URLSearchParams(window.location.search);
    const requested = (params.get("code") || "").toUpperCase();
    const home = levels.find((item) => item.codes.includes(requested));
    if (home) {
      setLevel(home.id);
      setCode(requested);
      const wanted = params.get("exam") || "";
      if (wanted === WEEKWISE || papers.some((paper) => paper.code === requested && paper.examType === wanted)) setExam(wanted);
    }
    setReady(true);
  }, [papers, levels, ready]);

  const withPapers = useMemo(() => new Set((papers || []).map((paper) => paper.code)), [papers]);
  const levelInfo = levels.find((item) => item.id === level);
  const subjectsForLevel = (levelInfo?.codes || []).map((id) => courses[id]).filter(Boolean);
  const subject = code ? courses[code] : undefined;
  const coursePapers = useMemo(() => (papers || []).filter((paper) => paper.code === code), [papers, code]);
  const exams = useMemo(() => examsOf(coursePapers), [coursePapers]);
  const visible = useMemo(() => coursePapers.filter((paper) => paper.examType === exam).sort(byNewest), [coursePapers, exam]);
  const keyedCount = visible.reduce((count, paper) => count + (paper.parseStatus === "ok" ? (paper.keyedCount ?? 0) : 0), 0);

  const [weeks, setWeeks] = useState<{ code: string; data: CourseWeeks | null } | null>(null);
  useEffect(() => {
    if (!code) return;
    let live = true;
    void loadWeeks(code).then((data) => { if (live) setWeeks({ code, data }); });
    return () => { live = false; };
  }, [code]);
  const weekData = weeks?.code === code ? weeks.data : null;
  const weekwise = exam === WEEKWISE;

  useEffect(() => {
    if (code && exams.length === 1 && !exam) setExam(exams[0]);
  }, [code, exams, exam]);

  useEffect(() => {
    if (ready) writeUrl(code, exam);
  }, [ready, code, exam]);

  function pickLevel(next: string) {
    setLevel(next);
    setCode("");
    setExam("");
  }

  function pickCourse(next: string) {
    setCode(next);
    setExam("");
  }

  if (catalog === false) {
    return (
      <div>
        <PageHeading title="PYQ practice" description={DESCRIPTION} />
        <div className="panel mt-3 flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
          <p role="status" className="text-muted">Couldn’t load the paper catalogue.</p>
          <button type="button" className="min-h-11 rounded-full border border-line px-3 text-accent hover:bg-hover" onClick={() => setCatalogRetry((current) => current + 1)}>Retry catalogue</button>
        </div>
      </div>
    );
  }

  if (!papers) {
    return (
      <div>
        <PageHeading title="PYQ practice" description={DESCRIPTION} />
        <p className="mt-3 text-sm text-muted">Loading papers…</p>
      </div>
    );
  }

  const practice = subject ? withPapers.has(subject.code) : false;

  return (
    <div>
      <PageHeading title="PYQ practice" description={DESCRIPTION} />
      <div role="group" aria-label="Choose papers" className="grid grid-cols-1 items-end gap-x-3 gap-y-2.5 rounded-2xl border border-line bg-hover p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] sm:p-4">
        <Select label="Level" value={level} onChange={pickLevel} placeholder="Choose level" options={levels.map(({ id, label }) => [id, label])} />
        <Select label="Course" value={code} onChange={pickCourse} disabled={!level} placeholder={level ? "Choose course" : "Choose a level first"} options={subjectsForLevel.map((item) => [item.code, `${item.code} · ${item.name}`])} />
        <Select label="Exam" value={exam} onChange={setExam} disabled={!subject || !practice} placeholder={subject && !practice ? "No practice papers" : "Choose exam"} options={[...exams, ...(weekData ? [WEEKWISE] : [])].map((id) => [id, examLabel(id)])} />
      </div>
      {!subject && <p className="mt-4 text-sm text-muted">{level ? "Choose a course to see its papers." : "Choose a level and course to see their papers."}</p>}
      {subject && practice && !exam && <p className="mt-4 text-sm text-muted">Choose an exam to see every paper for it.</p>}
      {subject && !practice && (
        <section aria-labelledby="pyq-none" className="mt-5">
          <h2 id="pyq-none" className="font-sans text-base font-semibold text-heading">No practice papers for {subject.code} yet</h2>
          <p className="mt-1 text-sm text-muted">
            {subject.links.length ? "Use the past paper sources below until papers are added here." : "No past papers have been added for this course yet."}
          </p>
        </section>
      )}
      {subject && weekwise && practice && weekData && (
        <section aria-labelledby="pyq-weeks" className="mt-5">
          <h2 id="pyq-weeks" className="font-sans text-base font-semibold text-heading">Week wise questions · {subject.code}</h2>
          <p className="mt-1 text-sm text-muted">Questions from all past papers, sorted into weeks by topic.</p>
          <div className="mt-2"><WeekList code={subject.code} data={weekData} /></div>
        </section>
      )}
      {subject && exam && !weekwise && practice && (
        <section aria-labelledby="pyq-papers" className="mt-5">
          <h2 id="pyq-papers" className="font-sans text-base font-semibold text-heading">{examLabel(exam)} papers · {subject.code}</h2>
          <div className="mt-2">
            {visible.length > 0 ? <PaperList papers={visible} /> : <p className="panel px-5 py-4 text-sm text-muted">No papers for this exam yet.</p>}
          </div>
        </section>
      )}
      {subject && practice && <PracticeTools key={subject.code} code={subject.code} exam={weekwise ? "" : exam} papers={coursePapers} keyedCount={keyedCount} />}
      {subject && (!practice || exam) && <CourseLinks course={subject} />}
    </div>
  );
}

function CourseLinks({ course }: { course: PracticeCourse }) {
  return (
    <section aria-labelledby="pyq-links" className="mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="pyq-links" className="font-sans text-base font-semibold text-heading">{course.links.length ? "Past paper sources" : "Course page"}</h2>
        <Link href={`/courses/${course.stem}${course.links.length ? "#pyq" : ""}`} className="text-sm text-accent hover:underline">{course.code} course page</Link>
      </div>
      {course.links.length > 0 && (
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {course.links.map((link) => (
            <li key={link.url + link.label}>
              <a href={link.url} target="_blank" rel="noreferrer" className="flex h-full flex-col rounded-xl border border-line bg-surface px-3 py-2.5 hover:border-accent hover:bg-hover">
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

function Select({ label, value, onChange, options, placeholder, disabled, className = "" }: { label: string; value: string; onChange: (value: string) => void; options: [string, string][]; placeholder: string; disabled?: boolean; className?: string }) {
  const id = useId();
  return (
    <div className={`min-w-0 text-xs font-medium text-muted ${className}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className="mt-1 block h-11 w-full min-w-0 rounded-lg border border-line bg-surface px-2.5 text-base font-normal text-ink focus:border-accent disabled:opacity-60 sm:text-sm">
        <option value="" disabled={!disabled}>{placeholder}</option>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </div>
  );
}

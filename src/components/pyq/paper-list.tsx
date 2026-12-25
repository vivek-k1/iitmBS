"use client";

import Link from "next/link";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { pyqCatalogUrl } from "@/lib/pyq/assets";
import { examDate } from "@/lib/pyq/exam-dates";
import { PYQ_SYNC_EVENT } from "@/lib/pyq/sync";
import { attemptKey, bestKey, examLabel, pdfHref, slotLabel, type CatalogPaper, type ResponseValue } from "@/lib/pyq/types";

type Best = { earned: number; max: number };

export const CHOICE = "inline-flex min-h-10 items-center rounded-full border px-4 text-sm";
const EXAM_ORDER = ["quiz1", "quiz2", "quiz3", "endterm", "oppe"];

export function termRank(term: string) {
  const match = /^(\d{4})T(\d)$/i.exec(term);
  return match ? Number(match[1]) * 10 + Number(match[2]) : 0;
}

const TERM_MONTHS: Record<string, string> = { "1": "Jan–Apr", "2": "May–Aug", "3": "Sep–Dec" };

/** "2026T2" → "May–Aug 2026", the months that term runs. */
export function termMonths(term: string) {
  const match = /^(\d{4})T([123])$/i.exec(term);
  return match ? `${TERM_MONTHS[match[2]]} ${match[1]}` : "";
}

export function examsOf(papers: CatalogPaper[]) {
  return [...new Set(papers.map((paper) => paper.examType))]
    .sort((a, b) => (EXAM_ORDER.indexOf(a) + 1 || 99) - (EXAM_ORDER.indexOf(b) + 1 || 99));
}

export function byNewest(a: CatalogPaper, b: CatalogPaper) {
  return termRank(b.term) - termRank(a.term) || a.slot.localeCompare(b.slot);
}

/** Loads the PYQ catalogue once per page. `null` while loading, `false` if it failed. */
export function usePyqCatalog(retry = 0) {
  const [papers, setPapers] = useState<CatalogPaper[] | null | false>(null);
  useEffect(() => {
    let live = true;
    setPapers(null);
    // Loads from the site's own origin (see pyqCatalogUrl), cache-busted so a new
    // deploy's papers show up immediately instead of waiting out a cached copy.
    fetch(`${pyqCatalogUrl()}?v=${Date.now()}`)
      .then((res) => {
        if (!res.ok) throw new Error("catalog missing");
        return res.json() as Promise<{ papers?: CatalogPaper[] }>;
      })
      .then((data) => { if (live) setPapers(Array.isArray(data.papers) ? data.papers.filter((paper) => !paper.copyOf) : []); })
      .catch(() => { if (live) setPapers(false); });
    return () => { live = false; };
  }, [retry]);
  return papers;
}

export function ExamChoices({ exams, value, onChange }: { exams: string[]; value: string; onChange: (exam: string) => void }) {
  return (
    <div role="group" aria-label="Exam" className="flex flex-wrap gap-2">
      {exams.map((id) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className={`${CHOICE} ${value === id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:bg-hover"}`}>{examLabel(id)}</button>
      ))}
    </div>
  );
}

type Progress = { best?: Best; resume?: boolean };

export function PaperList({ papers }: { papers: CatalogPaper[] }) {
  const [progress, setProgress] = useState<Record<string, Progress>>({});

  useEffect(() => {
    const read = () => {
      const next: Record<string, Progress> = {};
      for (const paper of papers) {
        const entry: Progress = {};
        try {
          const best = JSON.parse(localStorage.getItem(bestKey(paper.id)) || "null") as Best | null;
          if (best && typeof best.earned === "number") entry.best = best;
          const saved = JSON.parse(localStorage.getItem(attemptKey(paper.id)) || "null") as { responses?: Record<string, Partial<ResponseValue>>; index?: number; submitted?: boolean } | null;
          if (saved && !saved.submitted) {
            entry.resume = (saved.index ?? 0) > 0 || Object.values(saved.responses || {}).some((response) =>
              Boolean(response?.optionIds?.length) || Boolean(response?.nat?.trim()) ||
              response?.status === "marked" || response?.status === "answered_marked",
            );
          }
        } catch { /* ignore broken local progress */ }
        next[paper.id] = entry;
      }
      setProgress(next);
    };
    read();
    window.addEventListener("pageshow", read);
    window.addEventListener(PYQ_SYNC_EVENT, read);
    return () => { window.removeEventListener("pageshow", read); window.removeEventListener(PYQ_SYNC_EVENT, read); };
  }, [papers]);

  return (
    <ul aria-label="Papers" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {papers.map((paper) => {
        const ready = paper.parseStatus === "ok";
        const { best, resume } = progress[paper.id] || {};
        const slot = paper.slot && paper.slot !== "NA" ? slotLabel(paper.slot) : "";
        const status = !ready ? "PDF only" : resume ? "Resume" : best ? `Best ${best.earned}/${best.max}` : "Start";
        const title = `${paper.term}${slot ? ` ${slot}` : ""}, ${status}`;
        const sessionHref = `/practice/session/?paper=${encodeURIComponent(paper.id)}`;
        const startFresh = resume === false && !best;
        const when = examDate(paper.term, paper.examType, paper.date) || termMonths(paper.term);
        const total = paper.questionCount || 0, solved = paper.solutionCount || 0;
        const facts = [total > 0 && `${total} questions`, !!paper.totalMarks && `${paper.totalMarks} marks`, total > 0 && solved > 0 && (solved >= total ? "solutions" : `${solved} solutions`)].filter(Boolean).join(" · ");
        const tile = `relative flex min-w-0 items-center gap-2 rounded-2xl border py-2.5 pl-3.5 pr-1.5 ${resume ? "border-accent" : "border-line"} bg-surface hover:border-accent hover:bg-hover`;
        return (
          <li key={paper.id} className={tile}>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted"><span className="mr-1.5 font-sans text-base font-semibold text-ink">{paper.term}</span>{[slot, when].filter(Boolean).join(" · ")}</p>
              {facts && <p className="mt-0.5 text-xs text-muted">{facts}</p>}
            </div>
            {ready ? (
              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <Link href={startFresh ? `${sessionHref}&fresh=1` : sessionHref} aria-label={title} className="text-sm font-medium text-accent after:absolute after:inset-0 after:rounded-2xl after:content-['']">{status}</Link>
                {(resume || best) && <Link href={`${sessionHref}&fresh=1`} aria-label={`Start again, ${paper.term}${slot ? ` ${slot}` : ""}`} className="relative z-10 -mx-1 rounded px-1 py-1 text-xs text-muted hover:bg-surface hover:text-ink">Start again</Link>}
              </div>
            ) : (
              <a href={pdfHref(paper.driveFileId)} target="_blank" rel="noreferrer" aria-label={title} className="mr-2 text-sm font-medium text-muted after:absolute after:inset-0 after:rounded-2xl after:content-['']">{status}</a>
            )}
            {ready && (
              <a href={pdfHref(paper.driveFileId)} target="_blank" rel="noreferrer" aria-label={`PDF, ${paper.term}${slot ? ` ${slot}` : ""}`} title="PDF" className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink">
                <Download aria-hidden="true" className="h-4 w-4" />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Practice papers for one course, used on the course page PYQs tab. */
export function CoursePracticePapers({ code }: { code: string }) {
  const catalog = usePyqCatalog();
  const papers = catalog ? catalog.filter((paper) => paper.code === code) : [];
  const exams = examsOf(papers);
  const [exam, setExam] = useState("");
  const chosen = exams.includes(exam) ? exam : exams[0] || "";
  const shown = papers.filter((paper) => paper.examType === chosen).sort(byNewest);
  if (catalog === null || catalog === false) return null;
  if (!papers.length) {
    return (
      <section aria-labelledby="course-practice" className="mt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 id="course-practice" className="font-sans text-lg font-semibold text-heading">Practice papers</h3>
          <Link href={`/practice?code=${code}`} className="-my-1.5 inline-block py-1.5 text-sm text-accent hover:underline">Open in PYQ practice</Link>
        </div>
        <p className="mt-2 text-sm text-muted">No practice papers for {code} yet. Use the past paper sources below until papers are added here.</p>
      </section>
    );
  }
  return (
    <section aria-labelledby="course-practice" className="mt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 id="course-practice" className="font-sans text-lg font-semibold text-heading">Practice papers</h3>
        <Link href={`/practice?code=${code}`} className="-my-1.5 inline-block py-1.5 text-sm text-accent hover:underline">Open in PYQ practice</Link>
      </div>
      <div className="mt-2.5"><ExamChoices exams={exams} value={chosen} onChange={setExam} /></div>
      <div className="mt-3"><PaperList papers={shown} /></div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadPaper, MIX_SIZE, readBookmarks, readMistakes, sourcePaperId } from "@/lib/pyq/collect";
import { examLabel, slotLabel, type CatalogPaper, type PyqPaper } from "@/lib/pyq/types";
import { PYQ_SYNC_EVENT } from "@/lib/pyq/sync";

const CARD = "relative flex h-full flex-col rounded-xl border border-line bg-surface px-3 py-2.5 hover:border-accent hover:bg-hover";

function plain(html: string) {
  if (typeof document === "undefined") return html;
  const node = document.createElement("div");
  node.innerHTML = html;
  return (node.textContent || "").replace(/\s+/g, " ").trim();
}

/** How many wrong answers and bookmarks this course has on this device. */
export function useMistakeCount(code: string) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!code) { setCount(0); return; }
    const prefix = `${code.toLowerCase()}-`;
    const read = () => setCount(new Set([...readMistakes(), ...readBookmarks()].filter((id) => id.startsWith(prefix))).size);
    read();
    window.addEventListener(PYQ_SYNC_EVENT, read);
    return () => window.removeEventListener(PYQ_SYNC_EVENT, read);
  }, [code]);
  return count;
}

/** A set of questions from all past papers of one exam. */
export function MixCard({ code, exam, keyedCount }: { code: string; exam: string; keyedCount: number }) {
  const size = Math.min(MIX_SIZE, keyedCount);
  if (!exam || !size) return null;
  return (
    <div className={`${CARD} mt-3`}>
      <Link href={`/practice/session/?paper=mix-${code.toLowerCase()}-${exam}`} className="text-sm font-medium text-ink after:absolute after:inset-0 after:content-['']">Mixed {examLabel(exam)} practice</Link>
      <span className="mt-0.5 text-xs text-muted">{size} {size === 1 ? "question" : "questions"} with answer keys from past {examLabel(exam)} papers. {keyedCount > MIX_SIZE && "Start again for a new set."}</span>
    </div>
  );
}

export function MistakesCard({ code, count }: { code: string; count: number }) {
  if (!count) return <p className="panel px-4 py-3 text-sm text-muted">Nothing here yet. Wrong answers from submitted papers and your bookmarks collect here.</p>;
  return (
    <div className="panel flex flex-wrap items-center gap-3 px-4 py-3.5">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-medium">{count} {count === 1 ? "question" : "questions"} to practise again</p>
        <p className="mt-0.5 text-sm text-muted">Questions you got wrong in submitted papers, plus your bookmarks. A question leaves the list once you answer it correctly.</p>
      </div>
      <Link href={`/practice/session/?paper=review-${code.toLowerCase()}`} className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm text-on-accent">Review your mistakes</Link>
    </div>
  );
}

type Hit = { id: string; paper: PyqPaper; n: string; text: string };

/** Searches the text of every past question of one course. */
export function QuestionSearch({ code, papers }: { code: string; papers: CatalogPaper[] }) {
  const [query, setQuery] = useState("");
  const [requested, setRequested] = useState(false);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ papers: PyqPaper[]; incomplete: boolean } | null>(null);
  const term = query.trim().toLowerCase();

  useEffect(() => {
    if (!requested) return;
    let active = true;
    const ready = papers.filter((paper) => paper.parseStatus === "ok");
    void Promise.all(ready.map((paper) => loadPaper(paper.id))).then((downloads) => {
      if (!active) return;
      const loaded = downloads.filter((paper): paper is PyqPaper => paper !== null);
      loaded.sort((x, y) => y.term.localeCompare(x.term) || x.slot.localeCompare(y.slot));
      setResult({ papers: loaded, incomplete: loaded.length < ready.length });
    });
    return () => { active = false; };
  }, [papers, requested, retry]);

  const words = term.split(/\s+/).filter(Boolean);
  const hits: Hit[] = term.length >= 3 && result ? result.papers.flatMap((paper) => paper.questions
    .filter((q) => !q.skipFromScore)
    .map((q) => {
      const passage = q.parentId ? paper.passages.find((p) => p.id === q.parentId) : null;
      const text = plain(`${passage?.html || passage?.stemHtml || ""} ${q.stemHtml} ${q.options.map((o) => o.html).join(" ")}`);
      return { id: q.questionId, paper, n: q.paperQNumber, text };
    })
    .filter((hit) => words.every((w) => hit.text.toLowerCase().includes(w))))
    .slice(0, 30) : [];

  function snippet(text: string) {
    const at = Math.max(0, text.toLowerCase().indexOf(words[0] || "") - 60);
    return `${at > 0 ? "…" : ""}${text.slice(at, at + 220)}${text.length > at + 220 ? "…" : ""}`;
  }

  return (
    <div>
      <label htmlFor="pyq-search" className="text-sm font-medium">Search past questions</label>
      <input id="pyq-search" type="search" value={query} onChange={(event) => {
        const value = event.target.value;
        setQuery(value);
        if (value.trim().length >= 3) setRequested(true);
      }} placeholder={`Words from a ${code} question, e.g. a topic or keyword`}
        className="mt-1 block h-11 w-full rounded-lg border border-line bg-surface px-3 text-base sm:text-sm" />
      {term.length > 0 && term.length < 3 && <p className="mt-2 text-xs text-muted">Type at least 3 letters.</p>}
      {term.length >= 3 && !result && <p role="status" className="mt-2 text-sm text-muted">Loading questions…</p>}
      {term.length >= 3 && result?.incomplete && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p role="status" className="text-sm text-muted">{result.papers.length ? "Some papers couldn’t load. Search results may be incomplete." : "Couldn’t load the questions."}</p>
          <button type="button" className="min-h-11 rounded-full border border-line px-3 text-sm text-accent hover:bg-hover" onClick={() => {
            setResult(null);
            setRetry((current) => current + 1);
          }}>Retry downloads</button>
        </div>
      )}
      {term.length >= 3 && result && (
        hits.length ? (
          <ul aria-label="Matching questions" className="mt-2 divide-y divide-line rounded-xl border border-line bg-surface">
            {hits.map((hit) => (
              <li key={hit.id} className="relative px-3 py-2.5 hover:bg-hover">
                <Link href={`/practice/session/?${new URLSearchParams({ paper: sourcePaperId(hit.id), q: hit.id })}`} className="text-sm font-medium text-ink after:absolute after:inset-0 after:content-['']">
                  {examLabel(hit.paper.examType)} · {hit.paper.term}{hit.paper.slot && hit.paper.slot !== "NA" ? ` ${slotLabel(hit.paper.slot)}` : ""} · Question {hit.n}
                </Link>
                <p className="mt-0.5 text-xs leading-relaxed text-muted [overflow-wrap:anywhere]">{snippet(hit.text)}</p>
              </li>
            ))}
          </ul>
        ) : !result.incomplete && <p className="mt-2 text-sm text-muted">No {code} questions match “{query.trim()}”.</p>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCompanion } from "@/components/companion-provider";
import { loadCatalog, readBookmarks, readMistakes } from "@/lib/pyq/collect";
import { PYQ_SYNC_EVENT, readLocal, syncPyq } from "@/lib/pyq/sync";
import { examLabel, slotLabel, type CatalogPaper } from "@/lib/pyq/types";

type Row = { id: string; label: string; detail: string; at: number };

/** The name and course of a saved attempt, or null if its paper is gone. */
export function describeAttempt(id: string, papers: Map<string, CatalogPaper>) {
  const mix = /^mix-([a-z0-9]+)-([a-z0-9]+)$/.exec(id);
  if (mix) return { label: `${mix[1].toUpperCase()} · Mixed ${examLabel(mix[2])} practice`, code: mix[1].toUpperCase() };
  const review = /^review-([a-z0-9]+)$/.exec(id);
  if (review) return { label: `${review[1].toUpperCase()} · Your mistakes`, code: review[1].toUpperCase() };
  const week = /^week-([a-z0-9]+)-(\d+)$/.exec(id);
  if (week) return { label: `${week[1].toUpperCase()} · Week ${week[2]} questions`, code: week[1].toUpperCase() };
  const paper = papers.get(id);
  if (!paper) return null;
  const slot = paper.slot && paper.slot !== "NA" ? ` ${slotLabel(paper.slot)}` : "";
  return { label: `${paper.code} · ${examLabel(paper.examType)} · ${paper.term}${slot}`, code: paper.code };
}

/** My dashboard: unfinished PYQ papers to resume, and courses with mistakes to review. */
export function PyqProgressCard() {
  const { client, user } = useCompanion();
  const [rows, setRows] = useState<Row[]>([]);
  const [review, setReview] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let live = true;
    const read = async () => {
      const papers = new Map((await loadCatalog()).map((p) => [p.id, p]));
      const data = readLocal();
      const open = Object.entries(data.attempts)
        .filter(([, a]) => !a.submitted && Object.values(a.responses || {}).some((r) => r.optionIds?.length || r.nat))
        .map(([id, a]) => {
          const info = describeAttempt(id, papers);
          if (!info) return null;
          const answered = Object.values(a.responses || {}).filter((r) => r.optionIds?.length || r.nat).length;
          const total = Object.keys(a.responses || {}).length;
          return { id, label: info.label, detail: `${answered} of ${total} answered`, at: a.updatedAt || 0 };
        })
        .filter((row): row is Row => !!row)
        .sort((x, y) => y.at - x.at)
        .slice(0, 5);
      const codes = [...new Set([...readMistakes(), ...readBookmarks()].map((qid) => qid.split("-")[0]))].sort();
      if (!live) return;
      setRows(open);
      setReview(codes);
      setLoaded(true);
    };
    void read();
    void syncPyq(client, user?.id);
    window.addEventListener(PYQ_SYNC_EVENT, read);
    return () => { live = false; window.removeEventListener(PYQ_SYNC_EVENT, read); };
  }, [client, user?.id]);

  if (!loaded) return null;
  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-2xl">PYQ practice</h2>
        <Link href="/practice" className="text-sm text-accent hover:underline">All papers</Link>
      </div>
      {rows.length === 0 && review.length === 0 ? (
        <div className="panel mt-3 p-5 text-sm text-muted">No papers in progress. <Link href="/practice" className="text-accent hover:underline">Practise a past paper</Link>; your unfinished papers and mistakes show here{user ? " on every device you sign in on" : ""}.</div>
      ) : (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {rows.length > 0 && (
            <ul aria-label="Papers in progress" className="panel divide-y divide-line px-4">
              {rows.map((row) => (
                <li key={row.id} className="relative flex items-baseline justify-between gap-3 py-2.5 hover:bg-hover">
                  <Link href={`/practice/session/?paper=${encodeURIComponent(row.id)}`} className="min-w-0 text-sm [overflow-wrap:anywhere] after:absolute after:inset-0 after:content-['']">{row.label}</Link>
                  <span className="shrink-0 text-xs text-accent">Resume · {row.detail}</span>
                </li>
              ))}
            </ul>
          )}
          {review.length > 0 && (
            <ul aria-label="Mistakes to review" className="panel divide-y divide-line px-4">
              {review.map((stem) => (
                <li key={stem} className="relative flex items-baseline justify-between gap-3 py-2.5 hover:bg-hover">
                  <Link href={`/practice/session/?paper=review-${stem}`} className="text-sm after:absolute after:inset-0 after:content-['']">{stem.toUpperCase()} · Review your mistakes</Link>
                  <span className="shrink-0 text-xs text-muted">Wrong answers and bookmarks</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

"use client";

import Link from "next/link";
import { BookOpen, ClipboardList } from "lucide-react";
import { useEffect, useState } from "react";
import { PYQ_SYNC_EVENT } from "@/lib/pyq/sync";
import { attemptKey, bestKey } from "@/lib/pyq/types";
import { weekLabel, type CourseWeeks } from "@/lib/pyq/weeks";
import { noteUrl } from "../notes/use-last-read";
import type { PracticeNotes } from "./practice-library";

type Progress = { best?: { earned: number; max: number }; resume?: boolean };

/** One card per week of a course; each opens every past question from that week. */
export function WeekList({ code, data, notes }: { code: string; data: CourseWeeks; notes?: PracticeNotes }) {
  const [progress, setProgress] = useState<Record<string, Progress>>({});

  useEffect(() => {
    const read = () => {
      const next: Record<string, Progress> = {};
      for (const week of Object.keys(data.weeks)) {
        const id = `week-${code.toLowerCase()}-${week}`;
        try {
          const best = JSON.parse(localStorage.getItem(bestKey(id)) || "null") as Progress["best"] | null;
          const saved = JSON.parse(localStorage.getItem(attemptKey(id)) || "null") as { responses?: Record<string, { optionIds?: string[]; nat?: string }>; index?: number; submitted?: boolean } | null;
          const resume = Boolean(saved && !saved.submitted && ((saved.index ?? 0) > 0 || Object.values(saved.responses || {}).some((r) => r?.optionIds?.length || r?.nat)));
          next[week] = { best: best && typeof best.earned === "number" ? best : undefined, resume };
        } catch { /* ignore broken local progress */ }
      }
      setProgress(next);
    };
    read();
    window.addEventListener("pageshow", read);
    window.addEventListener(PYQ_SYNC_EVENT, read);
    return () => { window.removeEventListener("pageshow", read); window.removeEventListener(PYQ_SYNC_EVENT, read); };
  }, [code, data]);

  return (
    <ul aria-label="Weeks" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {Object.keys(data.weeks).sort((a, b) => Number(a) - Number(b)).map((week) => {
        const { best, resume } = progress[week] || {};
        const href = `/practice/session/?paper=week-${code.toLowerCase()}-${week}`;
        const status = resume ? "Resume" : best ? `Best ${best.earned}/${best.max}` : "Start";
        const count = data.weeks[week].length;
        return (
          <li key={week} className={`relative flex min-w-0 flex-col justify-between gap-3 rounded-2xl border p-3 ${resume ? "border-accent" : "border-line"} bg-surface hover:border-accent hover:bg-hover`}>
            <div>
              <p className="font-sans text-base font-semibold leading-snug text-ink">{weekLabel(data, week)}</p>
              <p className="mt-0.5 text-sm text-muted">{count} {count === 1 ? "question" : "questions"}</p>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <Link href={href} aria-label={`${weekLabel(data, week)}, ${status}`} className="text-sm font-medium text-accent after:absolute after:inset-0 after:rounded-2xl after:content-['']">{status}</Link>
              {notes?.weeks.includes(week) && <a href={noteUrl(notes.slug, `week-${week}`)} aria-label={`Notes, ${weekLabel(data, week)}`} className="relative z-10 -my-1.5 ml-auto inline-flex min-h-9 items-center gap-1 rounded-full border border-line bg-surface px-3 text-xs text-ink hover:border-accent"><BookOpen aria-hidden="true" className="size-3.5" />Notes</a>}
              {notes?.cheats?.includes(week) && <a href={noteUrl(notes.slug, `week-${week}-cheat`)} aria-label={`Cheat sheet, ${weekLabel(data, week)}`} className="relative z-10 -my-1.5 inline-flex min-h-9 items-center gap-1 rounded-full border border-line bg-surface px-3 text-xs text-ink hover:border-accent"><ClipboardList aria-hidden="true" className="size-3.5" />Cheat sheet</a>}
              {(resume || best) && <Link href={`${href}&fresh=1`} aria-label={`Start again, ${weekLabel(data, week)}`} className="relative z-10 -mx-1 rounded px-1 py-1 text-xs text-muted hover:bg-surface hover:text-ink">Start again</Link>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

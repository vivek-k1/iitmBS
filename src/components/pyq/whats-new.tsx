"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { NotebookPen } from "lucide-react";
import { AskDemo, CheatDemo, DrawDemo, LeaderboardDemo, WeekDemo } from "./feature-demos";
import { PracticeDialog } from "./practice-dialogs";

const SEEN = "iitmbs-pyq-news";
/** Change this when there is something new to show; everyone then sees the popup once more. */
const VERSION = "2026-12b";

export function newsUnseen() {
  try { return localStorage.getItem(SEEN) !== VERSION; } catch { return false; }
}

const SAMPLE_WEEKS = [["1", "Basics", 46], ["2", "Graphs and coverage", 93], ["3", "Data flow testing", 74], ["4", "Integration testing", 91]].map(([week, title, count]) => ({ week: String(week), title: String(title), count: Number(count) }));

function RoughDemo() {
  return (
    <div aria-hidden="true" className="flex items-center gap-4 rounded-xl border border-line bg-surface p-3 text-xs">
      <NotebookPen className="size-7 shrink-0 text-accent" />
      <div className="space-y-1.5"><p className="line-through decoration-accent/60 text-muted">25 + 37 = 52</p><p className="demo-late text-base text-ink">25 + 37 = 62</p></div>
      <span className="demo-late ml-auto rounded-full bg-accent/15 px-2.5 py-1 text-accent">Make neat</span>
    </div>
  );
}

/** Four short slides about the newer tools. Each "Try it" opens the real thing. */
export function WhatsNew({ open, onClose, onWeeks, paperId }: { open: boolean; onClose: () => void; onWeeks: () => void; paperId: string }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!open) return;
    setAt(0);
    try { localStorage.setItem(SEEN, VERSION); } catch { /* It may show again next time. */ }
  }, [open]);
  const tool = (name: string) => `/practice/session/?${new URLSearchParams({ paper: paperId, tool: name })}`;
  const slides: { title: string; text: string; demo: ReactNode; href?: string; onClick?: () => void }[] = [
    { title: "Week wise PYQs", text: "Past questions sorted by week and topic, so you can revise one week at a time.", demo: <WeekDemo weeks={SAMPLE_WEEKS} /> },
    { title: "Ask AI", text: "Ask about the question on your screen, in English or Hinglish. Needs Google sign-in, 20 questions a day.", demo: <AskDemo />, href: tool("ai") },
    { title: "Draw on the question", text: "Pen, disappearing ink, eraser and undo, right on the question.", demo: <DrawDemo />, href: tool("draw") },
    { title: "Rough sheet", text: "One sheet for each question: write, type or paste a picture. Make neat turns your handwriting into typed text.", demo: <RoughDemo />, href: tool("rough") },
    { title: "Leaderboard", text: "See where you stand in a course: marks solved and accuracy, under a name you pick just for this, next to everyone else practising.", demo: <LeaderboardDemo />, onClick: onClose },
    { title: "Topic wise cheat sheet", text: "Every week's formulas and must-remembers on one page in the course's Notes — or all weeks together on one, to revise before an exam.", demo: <CheatDemo />, onClick: onClose },
  ];
  const slide = slides[at], last = at === slides.length - 1, go = "inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm text-on-accent";
  return (
    <PracticeDialog open={open} title="What’s new in PYQ practice" onClose={onClose}>
      <div onKeyDown={(event) => { if (event.key === "ArrowRight" && !last) setAt(at + 1); if (event.key === "ArrowLeft" && at) setAt(at - 1); }}>
        <div key={at} aria-live="polite" className="mt-4">
          <div className="flex min-h-40 flex-col justify-center rounded-2xl bg-canvas p-4">{slide.demo}</div>
          <h3 className="mt-4 font-sans text-base font-semibold text-ink">{slide.title}</h3>
          <p className="mt-1 min-h-[4.5rem] text-sm leading-relaxed text-muted">{slide.text}</p>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <p className="mr-auto flex gap-1.5"><span className="sr-only">{at + 1} of {slides.length}</span>{slides.map((item, i) => <span key={item.title} aria-hidden="true" className={`h-1.5 rounded-full transition-all ${i === at ? "w-5 bg-accent" : "w-1.5 bg-line"}`} />)}</p>
          {slide.href ? <Link href={slide.href} className={go}>Try it</Link> : <button type="button" className={go} onClick={slide.onClick || onWeeks}>Try it</button>}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
          <button type="button" className="min-h-11 rounded-full px-3 text-muted hover:text-ink" onClick={onClose}>{last ? "Close" : "Skip"}</button>
          <span className="flex gap-2">
            <button type="button" disabled={!at} className="min-h-11 rounded-full border border-line px-4 enabled:hover:bg-hover disabled:opacity-50" onClick={() => setAt(at - 1)}>Back</button>
            <button type="button" autoFocus className="min-h-11 rounded-full border border-line px-4 hover:bg-hover" onClick={() => last ? onClose() : setAt(at + 1)}>{last ? "Done" : "Next"}</button>
          </span>
        </div>
      </div>
    </PracticeDialog>
  );
}

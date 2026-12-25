"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { loadCatalog } from "@/lib/pyq/collect";
import { PYQ_SYNC_EVENT, readLocal } from "@/lib/pyq/sync";
import { AskDemo, DrawDemo, ModeDemo, SolutionDemo, WeekDemo, type WeekCount } from "./pyq/feature-demos";
import { describeAttempt } from "./pyq/pyq-progress-card";

/** Counted from the paper catalogue when the site is built. */
export type PyqFacts = { papers: string; courses: number; solutions: string; codes: string[]; sample: { code: string; name: string; weeks: WeekCount[] } };

function Card({ href, title, text, label, big = false, children }: { href: string; title: string; text: string; label?: string; big?: boolean; children: ReactNode }) {
  return (
    <li className={big ? "lg:col-span-3" : "lg:col-span-2"}>
      <Link href={href} aria-label={label || title} className="panel group flex h-full flex-col gap-4 p-4 transition-colors hover:border-accent/40 hover:bg-hover focus-visible:border-accent/40 sm:p-5">
        <span>
          <span className={`flex items-center gap-2 font-serif leading-snug text-heading group-hover:text-accent ${big ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"}`}>{title}<ArrowRight aria-hidden="true" className="size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" /></span>
          <span className="mt-1 block text-sm leading-relaxed text-muted">{text}</span>
        </span>
        <span className="mt-auto block">{children}</span>
      </Link>
    </li>
  );
}

export function LandingFeatures({ pyq }: { pyq: PyqFacts }) {
  const { code, name, weeks } = pyq.sample, paper = `/practice/?code=${code}`;
  return (
    <section aria-labelledby="home-pyq">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="home-pyq" className="landing-section-title">Practise for your next exam</h2>
        <Link href="/practice" className="text-sm text-accent">All courses with past papers</Link>
      </div>
      <ul className="mt-5 grid gap-3 lg:grid-cols-6">
        <Card big href={`${paper}&exam=weekwise`} title="Week wise PYQs" text={`Every past question of a course, sorted by week and topic. Revise week 3 with only week 3 questions. Shown here: ${name}.`}><WeekDemo weeks={weeks} /></Card>
        <Card big href="/practice" label="Past papers" title="Past papers with solutions" text={`${pyq.papers} papers from ${pyq.courses} courses with answer keys, and hints and step by step solutions for ${pyq.solutions} questions.`}><SolutionDemo /></Card>
        <Card href="/practice" title="Learn, or sit the exam" text="Learning mode checks each answer at once. Exam mode runs the clock and gives a score at the end."><ModeDemo /></Card>
        <Card href="/practice" title="Ask AI" text="Stuck on a question? Ask about it in English or Hinglish. Free with Google sign-in, 20 questions a day."><AskDemo /></Card>
        <Card href="/practice" title="Draw and rough sheet" text="Write on the question itself, or keep a rough sheet for it. It is still there when you come back."><DrawDemo /></Card>
      </ul>
    </section>
  );
}

/** The last unfinished paper on this device. Shows nothing to someone who has not started one. */
export function ContinuePaper() {
  const [last, setLast] = useState<{ id: string; label: string; done: number; total: number } | null>(null);
  useEffect(() => {
    let live = true;
    const read = async () => {
      const open = Object.entries(readLocal().attempts)
        .filter(([, a]) => !a.submitted && Object.values(a.responses || {}).some((r) => r.optionIds?.length || r.nat))
        .sort(([, a], [, b]) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
      if (!open) { if (live) setLast(null); return; }
      const [id, attempt] = open, papers = /^(mix|review|week)-/.test(id) ? [] : await loadCatalog();
      const info = describeAttempt(id, new Map(papers.map((paper) => [paper.id, paper]))), answers = Object.values(attempt.responses || {});
      if (live) setLast(info ? { id, label: info.label, done: answers.filter((r) => r.optionIds?.length || r.nat).length, total: answers.length } : null);
    };
    void read();
    window.addEventListener(PYQ_SYNC_EVENT, read);
    return () => { live = false; window.removeEventListener(PYQ_SYNC_EVENT, read); };
  }, []);
  if (!last) return null;
  return (
    <section aria-label="Continue where you left off" className="panel relative flex flex-wrap items-center gap-x-4 gap-y-3 border-accent/40 p-4 hover:bg-hover sm:p-5">
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-xs text-muted">Continue where you left off</p>
        <p className="mt-0.5 font-medium text-ink">{last.label}</p>
        <div aria-hidden="true" className="bar-track mt-2 max-w-sm"><div className="bar-fill" style={{ width: `${(last.done / last.total) * 100}%` }} /></div>
        <p className="mt-1 text-xs text-muted">{last.done} of {last.total} answered</p>
      </div>
      <Link href={`/practice/session/?paper=${encodeURIComponent(last.id)}`} className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm text-on-accent after:absolute after:inset-0 after:content-['']">Resume</Link>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { longDate } from "@/lib/utils";

type Note = { date: string; kind: "site" | "res"; title: string; text: string; courses: string[] };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const FILTERS = [["all", "All"], ["site", "Site changes"], ["res", "New resources"]] as const;

export function UpdatesList({ notes, stems }: { notes: Note[]; stems: Record<string, string> }) {
  const [filter, setFilter] = useState<"all" | "site" | "res">("all");
  const shown = notes.filter((note) => filter === "all" || note.kind === filter);
  const months: { key: string; label: string; items: Note[] }[] = [];
  shown.forEach((note) => {
    const [y, m] = note.date.split("-");
    const key = `${y}-${m}`;
    let group = months.find((g) => g.key === key);
    if (!group) { group = { key, label: `${MONTHS[Number(m) - 1]} ${y}`, items: [] }; months.push(group); }
    group.items.push(note);
  });

  return (
    <>
      <div aria-label="Update filters" role="group" className="flex flex-wrap gap-2 border-y border-line py-2">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" onClick={() => setFilter(id)} aria-pressed={filter === id}
            className={`rounded-full border px-3 py-1 text-sm ${filter === id ? "border-accent bg-accent/15 text-accent" : "border-line bg-surface text-muted hover:bg-hover hover:text-ink"}`}>{label}</button>
        ))}
      </div>
      <div className="mt-6 space-y-8">
        {months.map((month) => (
          <section key={month.key}>
            <h2 className="text-2xl">{month.label}</h2>
            <ol className="panel mt-3 divide-y divide-line">
              {month.items.map((note) => (
                <li key={note.date + note.title} className="grid gap-1 px-5 py-4 sm:grid-cols-[7.5rem_1fr] sm:gap-5">
                  <div className="flex items-center gap-2 sm:block">
                    <p className="mono text-xs text-muted">{longDate(note.date)}</p>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] sm:mt-1.5 ${note.kind === "res" ? "bg-good/10 text-good" : "bg-accent/15 text-accent"}`}>{note.kind === "res" ? "Resources" : "Site"}</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-sans text-base font-medium text-ink">{note.title}</h3>
                    {note.text && <p className="mt-1 text-sm leading-6 text-muted">{note.text}</p>}
                    {note.courses.length > 0 && (
                      <p className="mt-2 flex flex-wrap gap-1.5">
                        {note.courses.map((code) => stems[code]
                          ? <Link key={code} href={`/courses/${stems[code]}`} className="mono rounded-md border border-line px-1.5 py-0.5 text-[11px] text-accent hover:bg-hover">{code}</Link>
                          : <span key={code} className="mono rounded-md border border-line px-1.5 py-0.5 text-[11px] text-muted">{code}</span>)}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}

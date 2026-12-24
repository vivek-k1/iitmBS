"use client";

import { PageHeading } from "@/components/page-heading";
import type { NoteSet } from "@/lib/notes";
import { noteUrl, useLastRead } from "./use-last-read";

export function NotesLibrary({ sets }: { sets: NoteSet[] }) {
  const last = useLastRead(sets);
  return (
    <div>
      <PageHeading title="Notes" description="Our own interactive notes, to read right here: simulations, worked examples, real cases, interview questions and a self-check in every chapter." />
      <div className="grid gap-4 md:grid-cols-2">
        {sets.map((set) => {
          const at = last[set.slug];
          return (
            <article key={set.slug} className="panel relative flex flex-col p-5 hover:bg-hover">
              <p className="mono text-xs text-accent">{set.code}</p>
              <h2 className="mt-1 text-2xl">
                <a href={at ? noteUrl(set.slug, at.page, at.place) : noteUrl(set.slug)} className="after:absolute after:inset-0 after:rounded-[18px] after:content-['']">{set.title}</a>
              </h2>
              <p className="mt-1 text-sm text-muted">{set.line}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-sm">
                <span aria-hidden="true" className="rounded-full bg-accent px-4 py-1.5 text-on-accent">{at ? "Continue" : "Start"}</span>
                {at && <span className="text-muted">You stopped in {at.title}</span>}
                {at && <a href={noteUrl(set.slug)} className="relative z-10 text-accent hover:underline">All chapters</a>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

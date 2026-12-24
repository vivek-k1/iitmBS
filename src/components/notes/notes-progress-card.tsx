"use client";

import Link from "next/link";
import type { NoteSet } from "@/lib/notes";
import { noteUrl, useLastRead } from "./use-last-read";

/** My dashboard: carry on with the notes where you stopped on this device. */
export function NotesProgressCard({ sets }: { sets: NoteSet[] }) {
  const last = useLastRead(sets);
  const rows = sets.filter((set) => last[set.slug]);
  if (!rows.length) return null;
  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-2xl">Continue reading</h2>
        <Link href="/notes" className="text-sm text-accent hover:underline">All notes</Link>
      </div>
      <ul aria-label="Notes you have started" className="panel mt-3 divide-y divide-line px-4">
        {rows.map((set) => (
          <li key={set.slug} className="relative -mx-4 flex items-baseline justify-between gap-3 px-4 py-2.5 hover:bg-hover">
            <a href={noteUrl(set.slug, last[set.slug].page, last[set.slug].place)} className="min-w-0 text-sm [overflow-wrap:anywhere] after:absolute after:inset-0 after:content-['']">{set.title} · {last[set.slug].title}</a>
            <span className="shrink-0 text-xs text-accent">Continue</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

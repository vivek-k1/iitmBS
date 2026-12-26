"use client";

import { useMemo } from "react";
import type { NoteSet } from "@/lib/notes";
import { noteUrl, useLastRead } from "./use-last-read";

/** Course page, Dashboard tab: start the notes or carry on where you stopped. */
export function CourseNotesCard({ set }: { set: NoteSet }) {
  const hasCheats = set.chapters.some((c) => c.cheat);
  const at = useLastRead(useMemo(() => [set], [set]))[set.slug];
  return (
    <div className="panel grid gap-5 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-muted">{at ? "Continue reading" : "Notes"}</p>
        <h2 className="mt-1 text-xl">{at ? at.title : "Interactive notes"}</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">{set.line}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <a href={noteUrl(set.slug, "", "chapters")} className="rounded-full border border-line px-4 py-2 text-sm hover:bg-hover">All chapters</a>
        {set.pages?.length
          ? set.pages.map((page) => <a key={page.slug} href={noteUrl(set.slug, page.slug)} className="rounded-full border border-line px-4 py-2 text-sm hover:bg-hover">{page.title}</a>)
          : hasCheats && <a href={noteUrl(set.slug, "", "cheats")} className="rounded-full border border-line px-4 py-2 text-sm hover:bg-hover">Cheat sheets</a>}
        <a href={at ? noteUrl(set.slug, at.page, at.place) : noteUrl(set.slug)} className="rounded-full bg-accent px-5 py-2 text-sm text-on-accent">{at ? "Continue" : "Open notes"}</a>
      </div>
    </div>
  );
}

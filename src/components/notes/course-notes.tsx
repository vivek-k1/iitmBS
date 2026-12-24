"use client";

import { useMemo } from "react";
import type { NoteSet } from "@/lib/notes";
import { noteUrl, useLastRead } from "./use-last-read";

/** Course page, Notes tab: every chapter of the interactive notes of this course. */
export function CourseNotes({ set }: { set: NoteSet }) {
  const at = useLastRead(useMemo(() => [set], [set]))[set.slug];
  const parts = [...new Set(set.chapters.map((c) => c.part))];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Notes</h2>
        <a href={at ? noteUrl(set.slug, at.page, at.place) : noteUrl(set.slug)} className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent">{at ? "Continue reading" : "Open the notes"}</a>
      </div>
      <p className="mt-1 text-sm text-muted">{set.line}{at ? ` You stopped in ${at.title}.` : ""}</p>
      <div className="mt-5 space-y-6">
        {parts.map((part) => (
          <section key={part}>
            <h3 className="font-sans text-lg font-semibold text-heading">{part}</h3>
            <ul className="panel mt-2 divide-y divide-line px-4">
              {set.chapters.filter((c) => c.part === part).map((c) => (
                <li key={c.slug} className="relative -mx-4 px-4 py-2.5 hover:bg-hover">
                  <a href={noteUrl(set.slug, c.slug)} className="font-medium text-ink after:absolute after:inset-0 after:content-['']">{c.title}</a>
                  <p className="text-sm text-muted">{c.line}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

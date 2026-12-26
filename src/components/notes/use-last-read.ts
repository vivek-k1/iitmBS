"use client";

import { useEffect, useState } from "react";
import type { NoteSet } from "@/lib/notes";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Address of a page of the notes. They are plain files, not Next.js routes, so use <a>, not <Link>. */
export function noteUrl(slug: string, page = "", place = "") {
  return `${BASE}/notes/${slug}/${page ? `${page}/` : ""}${place ? `#${place}` : ""}`;
}

export type LastRead = { page: string; title: string; place: string };

/** Where the reader stopped in each set of notes, saved by the notes themselves on this device. */
export function useLastRead(sets: Pick<NoteSet, "slug" | "key" | "chapters" | "pages">[]) {
  const [last, setLast] = useState<Record<string, LastRead>>({});
  useEffect(() => {
    const read = () => {
      const found: Record<string, LastRead> = {};
      for (const set of sets) {
        try {
          const saved = JSON.parse(localStorage.getItem(`${set.key}-last`) || "null");
          const chapter = Array.isArray(saved) && [...set.chapters, ...(set.pages || [])].find((c) => c.slug === saved[0]);
          if (chapter) found[set.slug] = { page: chapter.slug, title: chapter.title, place: String(saved[2] || "") };
        } catch { /* nothing saved, or storage is off */ }
      }
      setLast(found);
    };
    read();
    window.addEventListener("pageshow", read);
    return () => window.removeEventListener("pageshow", read);
  }, [sets]);
  return last;
}

import fs from "fs";
import path from "path";

export type NoteChapter = { slug: string; title: string; line: string; part: string; cheat?: boolean };
/** key: prefix the pages use in localStorage, e.g. `rl-last`. */
export type NoteSet = { slug: string; code: string; title: string; line: string; key: string; chapters: NoteChapter[]; pages?: { slug: string; title: string }[] };

let sets: NoteSet[] | null = null;

/** Interactive notes listed in data/notes.json; the chapters come from scripts/notes/build.mjs. */
export function loadNotes(): NoteSet[] {
  if (!sets) {
    const root = process.cwd();
    const list = JSON.parse(fs.readFileSync(path.join(root, "data", "notes.json"), "utf8")) as Omit<NoteSet, "key" | "chapters" | "pages">[];
    sets = list.map((set) => ({ ...set, ...JSON.parse(fs.readFileSync(path.join(root, "public", "notes", set.slug, "chapters.json"), "utf8")) }));
  }
  return sets;
}

/** Course code to the weeks that have their own cheat sheet page, for the practice session. */
export type CheatSheets = Record<string, { slug: string; weeks: string[] }>;
export function cheatSheets(): CheatSheets {
  return Object.fromEntries(loadNotes().flatMap((set) => {
    const weeks = set.chapters.flatMap((chapter) => (chapter.cheat ? /^week-(\d+)$/.exec(chapter.slug)?.[1] || [] : []));
    return weeks.length ? [[set.code, { slug: set.slug, weeks }]] : [];
  }));
}

export function notesByCode(code: string) {
  return loadNotes().find((set) => set.code === code) || null;
}

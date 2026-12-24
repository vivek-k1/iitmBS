import fs from "fs";
import path from "path";

export type NoteChapter = { slug: string; title: string; line: string; part: string };
/** key: prefix the pages use in localStorage, e.g. `rl-last`. */
export type NoteSet = { slug: string; code: string; title: string; line: string; key: string; chapters: NoteChapter[] };

let sets: NoteSet[] | null = null;

/** Interactive notes listed in data/notes.json; the chapters come from scripts/notes/build.mjs. */
export function loadNotes(): NoteSet[] {
  if (!sets) {
    const root = process.cwd();
    const list = JSON.parse(fs.readFileSync(path.join(root, "data", "notes.json"), "utf8")) as Omit<NoteSet, "key" | "chapters">[];
    sets = list.map((set) => ({ ...set, ...JSON.parse(fs.readFileSync(path.join(root, "public", "notes", set.slug, "chapters.json"), "utf8")) }));
  }
  return sets;
}

export function notesByCode(code: string) {
  return loadNotes().find((set) => set.code === code) || null;
}

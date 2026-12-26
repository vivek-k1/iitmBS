import fs from "fs";
import path from "path";
import { paperTotal } from "@/lib/seo";
import { PracticeLibrary, type PracticeCourse, type PracticeLevel } from "@/components/pyq/practice-library";
import { isPyq } from "@/lib/badges";
import { loadCatalog, loadCourses } from "@/lib/content";
import { notesByCode } from "@/lib/notes";
import { decodeText } from "@/lib/utils";

export const metadata = {
  title: "IITM BS PYQ practice: past papers with answers",
  description: `Practise ${paperTotal()} past papers of the IIT Madras BS degree: Quiz 1, Quiz 2 and End Term, question by question or as a timed exam, with answer keys, hints and solutions.`,
};

const LEVEL_OF: Record<string, [string, string]> = {
  foundation: ["foundation", "Foundation"],
  "diploma-p": ["diploma-p", "Diploma in Programming"],
  "diploma-ds": ["diploma-ds", "Diploma in Data Science"],
  bsc: ["degree", "Degree"],
  bs: ["degree", "Degree"],
  pgd: ["pg", "PG Diploma"],
  mtech: ["mtech", "MTech"],
};

export default function PracticePage() {
  const courses: Record<string, PracticeCourse> = {};
  const sorted = new Set(fs.readdirSync(path.join(process.cwd(), "data", "pyq", "weeks")).map((file) => file.replace(/\.json$/, "")));
  for (const course of loadCourses()) {
    if (course.kind === "project") continue;
    const notes = notesByCode(course.code), noteWeeks = (notes?.chapters || []).flatMap((chapter) => /^week-(\d+)$/.exec(chapter.slug)?.[1] || []), cheatWeeks = (notes?.chapters || []).flatMap((chapter) => (chapter.cheat ? /^week-(\d+)$/.exec(chapter.slug)?.[1] || [] : []));
    courses[course.code] = {
      ...(notes && noteWeeks.length ? { notes: { slug: notes.slug, weeks: noteWeeks, cheats: cheatWeeks } } : {}),
      code: course.code,
      stem: course.stem,
      name: decodeText(course.title),
      weeks: sorted.has(course.code),
      links: course.resources.filter(isPyq).map(({ label, url, desc, auth }) => ({ label, url, desc, auth })),
    };
  }
  const levels: PracticeLevel[] = [];
  for (const section of loadCatalog().sections) {
    const [id, label] = LEVEL_OF[section.id] || [section.id, section.title];
    let level = levels.find((item) => item.id === id);
    if (!level) {
      level = { id, label, codes: [] };
      levels.push(level);
    }
    for (const group of section.groups) {
      for (const code of group.codes) if (courses[code] && !level.codes.includes(code)) level.codes.push(code);
    }
  }
  for (const level of levels) level.codes.sort();
  return <PracticeLibrary courses={courses} levels={levels.filter((level) => level.codes.length)} />;
}

import fs from "fs";
import path from "path";
import { weekCounts } from "./lectures";
import type { TermDates } from "./assessments";
import type {
  CatalogSection,
  Course,
  CourseSummary,
  DegreeFile,
  GradingFile,
  LinkDirectoryItem,
  ScamSection,
  SearchCourse,
} from "./types";

const DATA = path.join(process.cwd(), "data");

function readJson<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA, name), "utf8")) as T;
}

let courses: Course[] | null = null;

export function loadCourses() {
  if (!courses) {
    const dir = path.join(DATA, "courses");
    courses = fs
      .readdirSync(dir)
      .filter((name) => name.endsWith(".json"))
      .map((name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")) as Course)
      .sort((a, b) => a.code.localeCompare(b.code));
  }
  return courses;
}

export function courseByStem(stem: string) {
  return loadCourses().find((course) => course.stem === stem.toLowerCase()) || null;
}

export function summaries(): CourseSummary[] {
  return loadCourses().map((course) => {
    const counts = weekCounts(course.weeks_data);
    return {
      stem: course.stem,
      code: course.code,
      title: course.title,
      program: course.program,
      credits: course.credits,
      kind: course.kind,
      standfirst: course.standfirst,
      prereq: course.prereq,
      lectureCount: counts.lectureCount,
      watchable: counts.watchable,
    };
  });
}

export function summaryMap() {
  const map: Record<string, CourseSummary> = {};
  summaries().forEach((course) => {
    map[course.code] = course;
  });
  return map;
}

export function loadCatalog() {
  return readJson<{ sections: CatalogSection[] }>("catalog.json");
}

export function loadGrading() {
  return readJson<GradingFile>("grading.json");
}

export type GradingDoc = { term: string; url: string; note?: string };
export function loadGradingDocs() {
  return readJson<{ terms: GradingDoc[] }>("grading-docs.json").terms;
}

export function loadDegree() {
  return readJson<DegreeFile>("degree.json");
}

export function loadDates() {
  const dates = readJson<TermDates>("dates.json");
  // The IITM calendar says "Programming quiz"; students and the rest of the site say OPPE.
  return { ...dates, items: dates.items.map((item) => ({ ...item, title: item.title.replace("Programming quiz", "OPPE") })) };
}

export function loadNptel() {
  return readJson<{
    title: string;
    sub: string;
    handbook: string;
    term: string;
    rules: string[];
    sections: { id: string; title: string; intro?: string; courses: Record<string, string>[] }[];
  }>("nptel.json");
}

export function loadLinks() {
  return readJson<{
    intro: string;
    groups: { id: string; title: string; short?: string; items: LinkDirectoryItem[] }[];
  }>("links.json");
}

export function loadUpdates() {
  return readJson<{
    title: string;
    sub: string;
    notes: { date: string; kind?: string; title: string; text?: string; summary?: string; courses?: string[]; links?: boolean }[];
    resource_notes: Record<string, string>;
  }>("updates.json");
}

export function loadContributors() {
  return readJson<{
    title: string;
    sub: string;
    groups: { id: string; title: string; intro?: string; people: { name: string }[] }[];
    missing?: { title: string; text: string; actions?: { label: string; url: string }[] };
    contribute?: {
      id?: string;
      title: string;
      intro?: string;
      cards: { title: string; text: string; label?: string; url?: string; label2?: string; url2?: string }[];
      actions?: { label: string; url: string }[];
      linkedin?: string;
      contact?: { text?: string; links?: { label: string; url: string }[] };
    };
  }>("contributors.json");
}

export function loadScam() {
  type Callout = { title: string; text: string; label: string; url: string };
  return readJson<{
    title: string;
    sub: string;
    intro: string[];
    callout: Callout;
    paid_callout?: Callout;
    sections: ScamSection[];
  }>("scam_alert.json");
}

export function loadTerm() {
  return readJson<{
    term: string;
    source: string;
    courses: Record<string, {
      name: string;
      level: string;
      program?: string;
      quiz1?: { held: boolean; weeks?: string; mode?: string };
      quiz2?: { held: boolean; weeks?: string; mode?: string };
      endterm?: { held: boolean; weeks?: string; mode?: string };
    }>;
  }>("term-syllabus.json");
}

export function loadSearchIndex() {
  return readJson<SearchCourse[]>("search-index.json");
}

import fs from "fs";
import path from "path";
import { SITE_URL } from "@/lib/config";
import { lectureRecords } from "@/lib/lectures";
import { decodeText } from "@/lib/utils";

/**
 * What search engines read about a page: descriptions and structured data. Every number comes from the site's
 * own data, and nothing is said here that the page does not show; search engines treat anything else as spam.
 */

const BASE = SITE_URL.endsWith("/") ? SITE_URL : `${SITE_URL}/`;
type PaperCard = { id: string; code: string; parseStatus: string; examType: string; solutionCount?: number | null; keyedCount?: number | null; questionCount?: number | null };
let papers: PaperCard[] | null = null;
function readyPapers(code?: string) {
  const copies = (papers ? {} : JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "pyq", "copies.json"), "utf8"))) as Record<string, string>;
  papers ??= (JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "pyq", "catalog.json"), "utf8")) as { papers: PaperCard[] }).papers.filter((paper) => paper.parseStatus === "ok" && !copies[paper.id]);
  return code ? papers.filter((paper) => paper.code === code) : papers;
}
/** 1742 becomes "1,700+", so the text does not change with every new paper. */
const roughly = (count: number) => (count < 100 ? String(count) : `${(Math.floor(count / 100) * 100).toLocaleString("en-IN")}+`);
export const paperTotal = () => roughly(readyPapers().length);

/** What the landing page says about past papers, all counted from the data. The sample course shows real week counts. */
export function pyqFacts(names: Record<string, string>, lectures: number) {
  const ready = readyPapers(), codes = [...new Set(ready.map((paper) => paper.code))], code = "CS3002";
  const { titles, weeks } = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "pyq", "weeks", `${code}.json`), "utf8")) as { titles: Record<string, string>; weeks: Record<string, string[]> };
  /** The whole catalogue, review queue included: what the site has collected, for the headline numbers. */
  const all = (JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "pyq", "catalog.json"), "utf8")) as { papers: PaperCard[] }).papers;
  return {
    papers: ready.length, allPapers: all.length, courses: codes.length,
    solutions: ready.reduce((sum, paper) => sum + (paper.solutionCount || 0), 0), keyed: ready.reduce((sum, paper) => sum + (paper.keyedCount || 0), 0),
    allQuestions: all.reduce((sum, paper) => sum + (paper.questionCount || 0), 0), codes,
    lectures,
    sample: { code, name: names[code] || code, weeks: Object.keys(weeks).sort((a, b) => Number(a) - Number(b)).map((week) => ({ week, title: titles[week] || `Week ${week}`, count: weeks[week].length })) },
  };
}

type CourseLike = { code: string; title: string; credits?: number | string | null; weeks_data: Parameters<typeof lectureRecords>[0]; hide_lectures?: boolean; stem: string };

export function courseSeo(course: CourseLike) {
  const name = decodeText(course.title), pyqs = readyPapers(course.code).length, lectures = course.hide_lectures ? 0 : lectureRecords(course.weeks_data).length;
  const has = [pyqs > 0 && `${pyqs} past papers to practise with answer keys`, lectures > 0 && `${lectures} lectures by week`, "study resources"].filter(Boolean).join(", ");
  return {
    title: `${course.code} ${name}${pyqs ? " PYQs and study material" : " study material"}`,
    description: `${course.code} ${name}, IIT Madras BS degree: ${has}. Free and student-run, not an official IIT Madras page.`,
  };
}

const site = { "@type": "WebSite", "@id": `${BASE}#website`, name: "IITMBS", alternateName: ["iitmbs.co.in", "IITM BS study companion"], url: BASE, inLanguage: "en" };
const crumbs = (list: [string, string][]) => ({ "@type": "BreadcrumbList", itemListElement: list.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: BASE + url })) });

export const homeData = () => ({
  "@context": "https://schema.org",
  "@graph": [site, { "@type": "Organization", "@id": `${BASE}#org`, name: "IITMBS", url: BASE, logo: `${BASE}icons/icon-512.png`, description: "Student-run study companion for the IIT Madras BS degree. Not affiliated with IIT Madras." }],
});

/** The page is about the course; the course itself is given by IIT Madras, not by this site. */
export function courseData(course: CourseLike) {
  const { description } = courseSeo(course), name = `${course.code} ${decodeText(course.title)}`, url = `${BASE}courses/${course.stem}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url, url, name, description, isPartOf: { "@id": `${BASE}#website` }, inLanguage: "en",
        about: { "@type": "Course", name: decodeText(course.title), courseCode: course.code, description: `${decodeText(course.title)} in the IIT Madras BS degree.`, provider: { "@type": "CollegeOrUniversity", name: "Indian Institute of Technology Madras", sameAs: "https://www.iitm.ac.in/" } } },
      crumbs([["Home", ""], ["Courses", "courses/"], [name, `courses/${course.stem}/`]]),
    ],
  };
}

/** Structured data for search engines; browsers show nothing. */
export function StructuredData({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

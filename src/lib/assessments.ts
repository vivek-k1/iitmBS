import { coursesByCode } from "./grading";
import type { GradingFile } from "./types";

const ASSESSMENT_PARTS = {
  "Quiz 1": "quiz1",
  "Quiz 2": "quiz2",
  "End term exam": "endterm",
} as const;
type ExamPart = typeof ASSESSMENT_PARTS[keyof typeof ASSESSMENT_PARTS];
type DateItem = { date: string; end?: string; title: string; programmingQuiz?: 1 | 2 | true };
/** oppe: programming exam days per course, from the grading document of the term. The calendar only lists the shared weekends. */
export type TermDates = { term: string; source: string; items: DateItem[]; oppe?: { date: string; title: string; codes: string[] }[] };
type TermCourses = Record<string, Partial<Record<ExamPart, { held: boolean }>>>;
export type Assessment = DateItem & { part?: ExamPart; codes: string[] };

export function termAssessments(dates: TermDates, term: string, courses: TermCourses, grading: GradingFile): Assessment[] {
  if (dates.term !== term) return [];
  const formulas = grading.term === term ? coursesByCode(grading) : {};
  const entries = Object.entries(courses);
  const oppes: Assessment[] = (dates.oppe || []).map((item) => ({ ...item, programmingQuiz: true, codes: item.codes.filter((code) => courses[code]) }));
  return [...oppes, ...dates.items.flatMap<Assessment>((item) => {
    const part = ASSESSMENT_PARTS[item.title as keyof typeof ASSESSMENT_PARTS];
    if (part) return [{ ...item, part, codes: entries.filter(([, course]) => course[part]?.held).map(([code]) => code) }];
    if (!item.programmingQuiz || dates.oppe) return [];
    // Without days per course: the calendar's shared weekends, for the courses whose formula has an OPPE.
    const codes = Object.keys(courses).filter((code) =>
      formulas[code]?.inputs.some(({ label }) => /^(OPPE|online proctored exam\b.*)$/i.test(label) || label.toUpperCase() === `OPPE ${item.programmingQuiz}`),
    );
    return [{ ...item, codes }];
  })].sort((a, b) => a.date.localeCompare(b.date));
}

export function assessmentToday() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata", dateStyle: "short" }).format(new Date());
}

export function nextAssessment(assessments: Assessment[], codes: string[], today: string) {
  return assessments.find((item) => (item.end || item.date) >= today && codes.some((code) => item.codes.includes(code)));
}

export function shortDate(iso: string) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const [, month, day] = iso.split("-");
  return month && day ? `${Number(day)} ${months[Number(month) - 1] || month}` : iso;
}

/** "21–22 Nov", or one day. */
export function shortRange(item: { date: string; end?: string }) {
  return item.end && item.end !== item.date
    ? item.end.slice(0, 7) === item.date.slice(0, 7)
      ? `${Number(item.date.slice(-2))}–${shortDate(item.end)}`
      : `${shortDate(item.date)} – ${shortDate(item.end)}`
    : shortDate(item.date);
}

export function assessmentLabel(item: Assessment) {
  if (!item.programmingQuiz) return `${item.title} · ${shortDate(item.date)}`;
  return `${item.title} · ${shortRange(item)} · Check your slot`;
}

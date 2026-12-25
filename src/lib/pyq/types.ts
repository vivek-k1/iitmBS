export type ExamType = "quiz1" | "quiz2" | "quiz3" | "endterm" | "oppe" | string;
export type QuestionType = "mcq" | "msq" | "nat";
export type AttemptStatus = "not_visited" | "not_answered" | "answered" | "marked" | "answered_marked";

export type CatalogPaper = {
  id: string;
  code: string;
  subject: string;
  level: "diploma" | "degree" | string;
  examType: ExamType;
  term: string;
  slot: string;
  date: string | null;
  pdfName: string;
  driveFileId: string;
  questionCount: number | null;
  totalMarks: number | null;
  keyedCount: number | null;
  solutionCount: number | null;
  parseStatus: "ok" | "listed" | "needs_review" | "needs_ocr" | string;
  /** Holds the same questions as this paper, so lists and sets leave it out. Saved attempts still open. */
  copyOf?: string;
};

export type PyqOption = {
  id: string;
  sourceId?: string;
  html: string;
  figure: string | null;
  content?: PyqContentBlock[];
};

export type PyqContentBlock =
  | { kind: "paragraph"; runs: (string | { src: string; height: number })[] }
  | { kind: "figure"; src: string; width: number };

export type PyqQuestion = {
  questionId: string;
  paperQNumber: string;
  sourceNumber: string;
  officialId: string;
  parentId: string | null;
  marks: number;
  type: QuestionType;
  skipFromScore: boolean;
  quality: string;
  stemHtml: string;
  stemFigures: string[];
  stemContent?: PyqContentBlock[];
  options: PyqOption[];
  answer: { kind: string; value?: string; optionIds?: string[]; tolerance?: number; source?: string } | null;
  solution: { status: "official" | "reviewed" | "generated" | "missing" | string; steps: { html?: string }[] };
  /** Set on mixed and review sets: where the question comes from. */
  origin?: { qNumber: string; label: string };
};

export type PyqPassage = { id: string; html?: string; stemHtml?: string; childIds?: string[] };

export type PyqPaper = {
  id: string;
  code: string;
  subject: string;
  level: string;
  examType: ExamType;
  term: string;
  slot: string;
  date: string | null;
  totalMarks: number;
  driveFileId: string;
  pdfName: string;
  parseStatus: string;
  passages: PyqPassage[];
  questions: PyqQuestion[];
};

export type ResponseValue = {
  optionIds: string[];
  nat: string;
  status: AttemptStatus;
};

export const EXAM_LABEL: Record<string, string> = {
  quiz1: "Quiz 1",
  quiz2: "Quiz 2",
  quiz3: "Quiz 3",
  endterm: "End term",
  oppe: "OPPE",
  review: "Review",
  weekwise: "Week wise",
};

export function examLabel(type: string) {
  return EXAM_LABEL[type] || type;
}

export function slotLabel(slot: string): string {
  if (slot === "AN") return "Afternoon";
  if (slot === "FN") return "Forenoon";
  if (slot === "NA") return "No slot";
  // Several papers of one session: NA1 is "Set 1", FN2 is "Forenoon, set 2".
  const set = /^(NA|AN|FN)(\d)$/.exec(slot);
  if (set) return set[1] === "NA" ? `Set ${set[2]}` : `${slotLabel(set[1])}, set ${set[2]}`;
  return slot;
}

export function pdfHref(fileId: string) {
  return `https://drive.google.com/file/d/${fileId}/view`;
}

export function attemptKey(paperId: string) {
  return `companion-pyq-attempt-${paperId}`;
}

export function bestKey(paperId: string) {
  return `companion-pyq-best-${paperId}`;
}

export const BOOKMARKS_KEY = "companion-pyq-bookmarks";

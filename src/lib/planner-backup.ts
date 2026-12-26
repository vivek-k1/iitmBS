import type { DegreePlan } from "./planner";

export type PlannerBackupRules = { codes: string[]; grades: string[]; nptelMax: number; apprenticeshipMax: number; titles?: Record<string, string> };
export const PLANNER_BACKUP_MAX = 128 * 1024;
const FORMAT = "the-companion-planner";
const VERSION = 1;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);
const isTerm = (id: string) => /^(20\d\d)f[123]$/.test(id) && Number(id.slice(0, 4)) >= 2021;
const validCredits = (value: unknown, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= max;

export function writePlannerBackup(plan: DegreePlan) {
  return JSON.stringify({ format: FORMAT, version: VERSION, plan: { ...plan, start: plan.start || "", terms: plan.terms || {} } }, null, 2);
}

export function readPlannerBackup(text: string, rules: PlannerBackupRules): DegreePlan {
  let input: unknown;
  try { input = JSON.parse(text); }
  catch { throw new Error("This file is not valid JSON."); }
  if (!isRecord(input) || input.format !== FORMAT || input.version !== VERSION || !isRecord(input.plan)) {
    throw new Error("Choose a Planner backup exported from IITMBS.");
  }
  const { grades, terms, track, start, nptel, apprenticeship } = input.plan;
  const courseCodes = new Set(rules.codes);
  const allowedGrades = new Set(rules.grades);
  const validGrade = (code: string, grade: unknown, planned = false) =>
    courseCodes.has(code) && typeof grade === "string" && (allowedGrades.has(grade) || (planned && grade === ""));
  const validGrades = (value: unknown): value is Record<string, string> =>
    isRecord(value) && Object.entries(value).every(([code, grade]) => validGrade(code, grade));
  if (!validGrades(grades) || !isRecord(terms) || (track !== "ba" && track !== "dl")
      || typeof start !== "string" || (start && !isTerm(start))
      || !validCredits(nptel, rules.nptelMax) || !validCredits(apprenticeship, rules.apprenticeshipMax)) {
    throw new Error("The backup contains invalid grades, dates, or credit totals.");
  }

  const termRecords: DegreePlan["terms"] = {};
  let datedCredits = 0;
  for (const [id, row] of Object.entries(terms)) {
    if (id === "_unassigned" && validGrades(row)) {
      termRecords[id] = row;
      continue;
    }
    if (!isTerm(id) || !isRecord(row)) throw new Error("The backup contains an invalid term record.");

    const record: DegreePlan["terms"][string] = {};
    for (const [code, value] of Object.entries(row)) {
      if (code === "_status" && (value === "study" || value === "break" || value === "rka")) {
        record._status = value;
      } else if (code === "_nptel" && validCredits(value, rules.nptelMax)) {
        record._nptel = value;
        datedCredits += value;
      } else if (typeof value === "string" && validGrade(code, value, true)) {
        record[code] = value;
      } else throw new Error("A term contains an unknown course, grade, status, or credit value.");
    }
    termRecords[id] = record;
  }
  if (datedCredits > nptel) throw new Error("The NPTEL total is lower than the term credits in this backup.");
  return { grades, terms: termRecords, track, start, nptel, apprenticeship };
}

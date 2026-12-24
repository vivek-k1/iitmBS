import type { PyqQuestion, ResponseValue } from "./types";

export function parseRational(raw: string): number | null {
  const text = raw.trim().replace(/\s+/g, "");
  if (!text || text === "-" || text === "+" || text === "/" || text === "-/") return null;
  const fraction = text.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    if (!denominator) return null;
    return Number(fraction[1]) / denominator;
  }
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function natEqual(input: string, key: string, tolerance = 0) {
  const given = parseRational(input);
  const expected = parseRational(key);
  if (given == null || expected == null) return false;
  return Math.abs(given - expected) <= tolerance + 1e-9;
}

export function hasResponse(question: PyqQuestion, response: ResponseValue | undefined) {
  if (!response) return false;
  if (question.type === "nat") return parseRational(response.nat) != null;
  return response.optionIds.length > 0;
}

export type Grade = { keyed: boolean; earned: number; max: number; correct: boolean };

export function gradeQuestion(question: PyqQuestion, response: ResponseValue | undefined): Grade {
  const max = question.marks;
  const answer = question.answer;
  if (!answer) return { keyed: false, earned: 0, max, correct: false };
  if (question.type === "nat" && answer.value) {
    const correct = natEqual(response?.nat || "", answer.value, answer.tolerance || 0);
    return { keyed: true, earned: correct ? max : 0, max, correct };
  }
  const expected = new Set(answer.optionIds || []);
  if (!expected.size) return { keyed: false, earned: 0, max, correct: false };
  const given = new Set(response?.optionIds || []);
  const correct = expected.size === given.size && [...expected].every((id) => given.has(id));
  return { keyed: true, earned: correct ? max : 0, max, correct };
}

export function nextStatus(current: ResponseValue["status"], answered: boolean, mark?: boolean): ResponseValue["status"] {
  const marked = mark ?? (current === "marked" || current === "answered_marked");
  if (marked && answered) return "answered_marked";
  if (marked) return "marked";
  if (answered) return "answered";
  return current === "not_visited" ? "not_answered" : "not_answered";
}

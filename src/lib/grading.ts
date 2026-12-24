import type { GradeCourse, GradingFile } from "./types";

type FormulaFn = (...args: Array<number | ((...values: number[]) => number)>) => number;

export function readMark(raw: string, max = 100) {
  const text = raw.trim();
  if (!text) return 0;
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return null;
  const mark = Number(text);
  return mark <= max ? mark : null;
}

export function compile(expr: string, names: string[]): FormulaFn {
  return new Function(...names, "max", "min", `return (${expr});`) as FormulaFn;
}

export function run(fn: FormulaFn, names: string[], vals: Record<string, number>) {
  const args = names.map((n) => vals[n] || 0);
  return fn(...args, Math.max, Math.min);
}

export function gradeFor(bands: GradingFile["bands"], fail: GradingFile["fail"], t: number) {
  for (const band of bands) if (reaches(t, band.min)) return band;
  return { grade: fail.grade, gp: fail.gp };
}

function reaches(score: number, threshold: number) {
  return score >= threshold || Math.abs(score - threshold) < 1e-9;
}

function courseRules(course: GradeCourse) {
  const names = course.inputs.map((input) => input.id);
  const formula = compile(course.formula, names);
  const bonus = course.bonusFormula ? compile(course.bonusFormula, names) : null;
  const gateNames = [...names, "T"];
  const gates = (course.gates || []).map((gate) => ({ label: gate.label, fn: compile(gate.expr, gateNames) }));
  return {
    score: (marks: Record<string, number>) => run(formula, names, marks),
    bonus: (marks: Record<string, number>) => bonus ? run(bonus, names, marks) : 0,
    gates: (marks: Record<string, number>, T: number) => gates.map(({ label, fn }) => ({
      label,
      ok: Boolean(run(fn, gateNames, { ...marks, T: Math.round(T * 1e9) / 1e9 })),
    })),
  };
}

function baseMarks(course: GradeCourse, marks: Record<string, number>) {
  return Object.fromEntries(course.inputs.map((input) => [input.id, input.bonus ? 0 : marks[input.id] ?? 0]));
}

export function calculateGrade(course: GradeCourse, file: GradingFile, marks: Record<string, number>) {
  try {
    const rules = courseRules(course);
    const base = baseMarks(course, marks);
    const withoutBonus = rules.score(base);
    const withBonus = rules.score(marks) + rules.bonus(marks);
    if (!Number.isFinite(withoutBonus) || !Number.isFinite(withBonus)) return null;
    const gates = rules.gates(base, withoutBonus);
    const gateFailed = gates.some((gate) => !gate.ok);
    const score = !gateFailed && reaches(withoutBonus, file.pass_mark) ? withBonus : withoutBonus;
    const grade = gateFailed && course.failOnUnmetGate ? file.fail : gradeFor(file.bands, file.fail, score);
    return { score, withoutBonus, grade, gates, conditional: gateFailed && !course.failOnUnmetGate };
  } catch {
    return null;
  }
}

export function endTermId(course: GradeCourse) {
  const ids = course.inputs.map((i) => i.id);
  if (ids.includes("F")) return "F";
  const byLabel = course.inputs.find((i) => /end\s*term/i.test(i.label || ""));
  if (byLabel) return byLabel.id;
  const scored = course.inputs.filter((i) => !i.bonus);
  return scored.length ? scored[scored.length - 1].id : null;
}

export function neededFinal(course: GradeCourse, vals: Record<string, number>, target: number, endId?: string | null) {
  const id = endId || endTermId(course);
  const endInput = course.inputs.find((input) => input.id === id && !input.bonus);
  if (!endInput) return null;
  const finalId = endInput.id;
  try {
    const rules = courseRules(course);
    const base = baseMarks(course, vals);
    if (course.inputs.some((input) => input.id !== id && (base[input.id] < 0 || base[input.id] > (input.max ?? 100) || !Number.isFinite(base[input.id])))) return null;
    const max = endInput.max ?? 100;
    function meets(final: number) {
      const marks = { ...base, [finalId]: final };
      const score = rules.score(marks);
      return reaches(score, target) && rules.gates(marks, score).every((gate) => gate.ok);
    }

    if (!meets(max)) return null;
    // Search the hundredths students can enter, including exact threshold marks.
    let lo = 0;
    let hi = Math.ceil(max * 100);
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (meets(mid / 100)) hi = mid;
      else lo = mid + 1;
    }
    return Math.min(max, lo / 100);
  } catch {
    return null;
  }
}

export function coursesByCode(file: GradingFile) {
  const map: Record<string, GradeCourse> = {};
  file.levels.forEach((level) => level.courses.forEach((course) => {
    map[course.code] = course;
  }));
  return map;
}

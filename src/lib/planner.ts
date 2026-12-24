import type { DegreeFile, GradingFile } from "./types";

export type PlanCatalogItem = { c: string; t: string; cr: number; program: string; q: string; kind?: string; stem?: string };
export type PlannerCourse = { code: string; title: string; credits: number; program: string; prereq: string; kind: string; stem?: string };
export type TermRecord = { [code: string]: string | number | undefined; _status?: "study" | "break" | "rka"; _nptel?: number };
export type DegreePlan = { grades: Record<string, string>; track: "ba" | "dl"; nptel: number; apprenticeship: number; start: string; terms: Record<string, TermRecord> };
export const EMPTY_PLAN: DegreePlan = { grades: {}, track: "ba", nptel: 0, apprenticeship: 0, start: "", terms: {} };
export const TERM_PERIODS = ["Jan–Apr", "May–Aug", "Sep–Dec"] as const;
// Keep the legacy best-grade summary while recording separate undated attempts.
const UNASSIGNED_RECORD = "_unassigned";

export function termIndex(id: string) {
  const match = /^(20\d\d)f([123])$/.exec(id);
  return match ? (Number(match[1]) - 2021) * 3 + Number(match[2]) - 1 : -1;
}

export function termId(index: number) {
  return `${2021 + Math.floor(index / 3)}f${index % 3 + 1}`;
}

export function termLabel(id: string) {
  const index = termIndex(id);
  return index < 0 ? id : `${TERM_PERIODS[index % 3]} ${id.slice(0, 4)}`;
}

export function isBeforePlanStart(id: string, start: string) {
  const index = termIndex(id);
  return index >= 0 && index < termIndex(start);
}

export function currentTermIndex(date = new Date()) {
  return (date.getFullYear() - 2021) * 3 + Math.floor(date.getMonth() / 4);
}

export function nptelInTerms(terms: DegreePlan["terms"]) {
  return Object.values(terms).reduce((sum, term) => sum + (Number(term?._nptel) || 0), 0);
}

export function restoreDegreePlan(stored: Partial<DegreePlan> | null): DegreePlan | null {
  if (!stored) return null;
  const { [UNASSIGNED_RECORD]: unassigned, ...terms } = stored.terms || {};
  const assigned = new Set(Object.values(terms).flatMap((record) => Object.keys(record || {})));
  const grades = unassigned
    ? Object.fromEntries(Object.entries(unassigned).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
    : Object.fromEntries(Object.entries(stored.grades || {}).filter(([code]) => !assigned.has(code)));
  return {
    ...EMPTY_PLAN,
    ...stored,
    terms,
    grades,
    nptel: Math.max(0, (Number(stored.nptel) || 0) - nptelInTerms(terms)),
  };
}

function termHistory(plan: DegreePlan, gp: Record<string, number>, pass: Record<string, 1>) {
  const grades = { ...plan.grades };
  const firstAttempt: Record<string, number> = {};
  const firstPass: Record<string, number> = {};
  const rank = (grade: string) => gp[grade] ?? (grade === "I" ? -1 : -2);
  for (const [id, term] of Object.entries(plan.terms)) {
    const index = termIndex(id);
    if (index < 0 || isBeforePlanStart(id, plan.start)) continue;
    for (const [code, grade] of Object.entries(term)) {
      if (code.startsWith("_") || typeof grade !== "string") continue;
      firstAttempt[code] = Math.min(firstAttempt[code] ?? index, index);
      if (rank(grade) > rank(grades[code])) grades[code] = grade;
      if (pass[grade]) firstPass[code] = Math.min(firstPass[code] ?? index, index);
    }
  }
  return { grades, firstAttempt, firstPass };
}

export function storeDegreePlan(plan: DegreePlan, scale: ReturnType<typeof gradeScale>, rules: Pick<DegreeFile, "nptel_max">): DegreePlan {
  const overlappingAttempts = Object.values(plan.terms).some((term) =>
    Object.keys(term).some((code) => Object.hasOwn(plan.grades, code)),
  );
  return {
    ...plan,
    grades: termHistory(plan, scale.gp, scale.pass).grades,
    terms: overlappingAttempts ? { ...plan.terms, [UNASSIGNED_RECORD]: plan.grades } : plan.terms,
    nptel: Math.min(rules.nptel_max, plan.nptel + nptelInTerms(plan.terms)),
  };
}

export function buildCatalog(
  courses: PlannerCourse[],
  rules: DegreeFile,
): PlanCatalogItem[] {
  const list: PlanCatalogItem[] = courses.map((c) => ({ c: c.code, t: c.title, cr: c.credits, program: c.program, q: c.prereq || "", kind: c.kind, stem: c.stem }));
  (rules.extra_courses || []).forEach((extra) => {
    if (!list.some((row) => row.c === extra.c)) {
      list.push({ c: extra.c, t: extra.t, cr: extra.cr, program: extra.program, q: extra.q || "" });
    }
  });
  return list;
}

export function gradeScale(bands: GradingFile) {
  const gp: Record<string, number> = {};
  const pass: Record<string, 1> = {};
  const grades = bands.bands.map((b) => {
    gp[b.grade] = b.gp;
    pass[b.grade] = 1;
    return b.grade;
  });
  if (bands.fail) {
    gp[bands.fail.grade] = bands.fail.gp;
    grades.push(bands.fail.grade);
  }
  return { gp, pass, grades: [...grades, "I"] };
}

export function clampPlan(plan: Partial<DegreePlan> | null, catalog: PlanCatalogItem[], grades: string[], rules: DegreeFile): DegreePlan {
  const cat: Record<string, 1> = {};
  catalog.forEach((c) => {
    cat[c.c] = 1;
  });
  const next: Record<string, string> = {};
  Object.entries(plan?.grades || {}).forEach(([code, grade]) => {
    if (cat[code] && grades.includes(grade)) next[code] = grade;
  });
  const terms: DegreePlan["terms"] = {};
  let room = rules.nptel_max;
  for (const [id, row] of Object.entries(plan?.terms || {}).sort(([a], [b]) => termIndex(a) - termIndex(b))) {
    if (termIndex(id) < 0 || !row || typeof row !== "object") continue;
    const record: TermRecord = {};
    for (const [code, value] of Object.entries(row)) {
      if (cat[code] && typeof value === "string" && (!value || grades.includes(value))) record[code] = value;
    }
    if (row._status === "break" || row._status === "rka") record._status = row._status;
    const nptel = Math.max(0, Math.min(room, Math.trunc(Number(row._nptel)) || 0));
    if (nptel) record._nptel = nptel;
    room -= nptel;
    if (Object.keys(record).length) terms[id] = record;
  }
  return {
    grades: next,
    track: plan?.track === "dl" ? "dl" : "ba",
    nptel: Math.max(0, Math.min(room, parseInt(String(plan?.nptel ?? 0), 10) || 0)),
    apprenticeship: Math.max(0, Math.min(rules.apprenticeship_max || 12, parseInt(String(plan?.apprenticeship ?? 0), 10) || 0)),
    start: plan?.start && termIndex(plan.start) >= 0 ? plan.start : "",
    terms,
  };
}

export function computePlan(plan: DegreePlan, catalog: PlanCatalogItem[], rules: DegreeFile, scale: ReturnType<typeof gradeScale>) {
  const cat: Record<string, PlanCatalogItem> = {};
  catalog.forEach((c) => {
    cat[c.c] = c;
  });
  const credits = (code: string) => cat[code]?.cr || 0;
  const isProject = (code: string) => cat[code]?.kind === "project";
  const { grades, firstAttempt, firstPass } = termHistory(plan, scale.gp, scale.pass);
  const isPass = (code: string) => Boolean(scale.pass[grades[code]]);
  const used: Record<string, 1> = {};
  const covered: Record<string, string> = {};

  function claim(codes: string[]) {
    let got = 0;
    const missing: string[] = [];
    const done: string[] = [];
    (codes || []).forEach((code) => {
      if (!cat[code]) {
        missing.push(code);
        return;
      }
      if (isPass(code)) {
        if (!used[code]) {
          used[code] = 1;
          got += credits(code);
        }
        done.push(code);
      } else if (isProject(code) && code.endsWith("P") && firstPass[code.slice(0, -1)] <= termIndex(rules.project_included_until)) {
        covered[code] = code.slice(0, -1);
        done.push(code);
      } else missing.push(code);
    });
    const need = (codes || []).reduce((s, code) => s + credits(code), 0);
    return { got, need, missing, done, complete: missing.length === 0 && (codes || []).length > 0 };
  }

  function takeUpTo(codes: string[], cap: number) {
    let got = 0;
    const picked: string[] = [];
    codes.forEach((code) => {
      if (used[code] || !isPass(code) || !cat[code]) return;
      const cr = credits(code);
      if (got < cap) {
        used[code] = 1;
        got += cr;
        picked.push(code);
      }
    });
    return { got, picked };
  }

  const tracks = rules.diploma_ds?.tracks || [];
  const dsTrack = tracks.find((t) => t.id === plan.track) || tracks[0] || { id: "ba", label: "", detail: "", courses: [] };
  const foundation = claim(rules.foundation);
  const dipProg = claim(rules.diploma_programming);
  const dsMan = claim(rules.diploma_ds.mandatory);
  const dsOpt = claim(dsTrack.courses);
  const dipDs = {
    got: dsMan.got + dsOpt.got,
    need: dsMan.need + dsOpt.need,
    missing: dsMan.missing.concat(dsOpt.missing),
    complete: dsMan.complete && dsOpt.complete,
  };
  const cores = claim(rules.degree_core);
  const otherTrack = tracks.filter((track) => track.id !== dsTrack.id).flatMap((track) => track.courses);
  const electivePool = [...new Set([...catalog.filter((c) => c.program === "BS elective").map((c) => c.c), ...otherTrack])]
    .sort((a, b) => Number(rules.pg_electives.includes(a)) - Number(rules.pg_electives.includes(b)) || a.localeCompare(b));
  const deficit = Object.keys(covered).reduce((sum, code) => sum + credits(code), 0);
  const bscNeed = rules.bsc_elective_credits + deficit;
  const nptel = Math.min(rules.nptel_max, plan.nptel + nptelInTerms(plan.terms));
  const nptelBsc = Math.min(nptel, bscNeed, rules.nptel_bsc_max);
  const nptelBs = Math.min(nptel - nptelBsc, rules.bs_elective_credits, rules.nptel_bs_max);
  const electives = takeUpTo(electivePool, bscNeed - nptelBsc + rules.bs_elective_credits - nptelBs);
  const bscEl = Math.min(electives.got, bscNeed - nptelBsc);
  const bsEl = Math.min(electives.got - bscEl, rules.bs_elective_credits - nptelBs);
  const appBs = Math.min(plan.apprenticeship, rules.bs_elective_credits - nptelBs - bsEl);
  const pgCore = claim(rules.pg_core);
  const pgEl = takeUpTo(rules.pg_electives, Infinity);
  const mtech = claim(rules.mtech);
  const extras = takeUpTo(electivePool, Infinity);
  const streams = matchStreams([...electives.picked, ...extras.picked], rules, credits);
  let courseCredits = 0;
  Object.keys(used).forEach((code) => {
    courseCredits += credits(code);
  });
  const total = courseCredits + nptelBsc + nptelBs + appBs;
  const flags = {
    foundation: foundation.complete,
    one_diploma: foundation.complete && (dipProg.complete || dipDs.complete),
    both_diplomas: foundation.complete && dipProg.complete && dipDs.complete,
    bsc: false,
    bs: false,
    pg: false,
    mtech: false,
  };
  const diplomaCodes = [...new Set([...rules.diploma_programming, ...rules.diploma_ds.mandatory, ...dsTrack.courses])];
  const diplomaCgpa = average([...rules.foundation, ...diplomaCodes]).cgpa;
  const projectCgpa = average(diplomaCodes.filter(isProject)).cgpa;
  const { cgpa, gradedCredits, gradedCount } = average(Object.keys(grades));
  const degreeEntry = flags.both_diplomas && diplomaCgpa !== null && diplomaCgpa >= rules.eligibility.degree_entry.diploma_cgpa
    && (projectCgpa === null ? diplomaCodes.filter(isProject).every((code) => covered[code]) : projectCgpa >= rules.eligibility.degree_entry.project_cgpa);
  const termsElapsed = plan.start ? Math.max(0, currentTermIndex() - termIndex(plan.start) + 1) : null;
  const requiredBeforeDegree = [...rules.foundation, ...diplomaCodes].map((code) => firstPass[covered[code] || code]);
  const entryLimitApplies = Boolean(plan.start && termIndex(plan.start) >= termIndex(rules.eligibility.degree_entry.limit_from));
  const deadline = termIndex(plan.start) + rules.eligibility.degree_entry.limit_terms - 1;
  const degreeDeadlineMet = !entryLimitApplies ? true : requiredBeforeDegree.some((index) => index > deadline)
    ? false : requiredBeforeDegree.every((index) => index != null) ? true : null;
  flags.bsc = degreeEntry && degreeDeadlineMet === true && cores.complete && bscEl + nptelBsc >= bscNeed
    && termsElapsed !== null && termsElapsed >= rules.eligibility.min_terms.bsc;
  flags.bs = flags.bsc && bsEl + nptelBs + appBs >= rules.bs_elective_credits && streams.ok
    && termsElapsed !== null && termsElapsed >= rules.eligibility.min_terms.bs;
  flags.pg = flags.bs && pgCore.complete && pgEl.got >= rules.pg_elective_credits && cgpa !== null && cgpa >= rules.pg_cgpa_min;
  flags.mtech = flags.pg && mtech.complete;

  function average(codes: string[]) {
    let points = 0;
    let gradedCredits = 0;
    let gradedCount = 0;
    for (const code of codes) {
      if (!cat[code] || scale.gp[grades[code]] == null) continue;
      points += scale.gp[grades[code]] * credits(code);
      gradedCredits += credits(code);
      gradedCount++;
    }
    return { cgpa: gradedCredits ? points / gradedCredits : null, gradedCredits, gradedCount };
  }
  return {
    foundation, dipProg, dipDs, dsTrack, cores, bscEl, bsEl,
    nptelBsc, nptelBs, appBs, pgCore, pgEl, mtech, bscNeed, covered, streams,
    total, flags, cgpa, gradedCredits, gradedCount, grades, firstPass, firstAttempt, diplomaCodes,
    diplomaCgpa, projectCgpa, termsElapsed, degreeEntry, degreeDeadlineMet, entryLimitApplies,
  };
}

function matchStreams(codes: string[], rules: DegreeFile, credits: (code: string) => number) {
  const { hm_credits: hmNeed, bp_l4: bpNeed, bd_l4: bdNeed } = rules.bs_rules;
  const slots = [
    ...Array<string>(Math.ceil(hmNeed / 4)).fill("HM"),
    ...Array<string>(bpNeed).fill("BP"),
    ...Array<string>(bdNeed).fill("BD"),
  ];
  const owner: string[] = [];
  function place(code: string, seen: Set<number>): boolean {
    const tags = (rules.elective_tags[code] || "").split("/").map((tag) => tag.trim());
    const level = Number(/^[A-Z]+(\d)/.exec(code)?.[1]);
    return slots.some((slot, index) => {
      if (seen.has(index) || !tags.includes(slot) || (slot !== "HM" && !(level >= 4))) return false;
      seen.add(index);
      if (owner[index] && !place(owner[index], seen)) return false;
      owner[index] = code;
      return true;
    });
  }
  for (const code of codes) place(code, new Set());
  const picked = (tag: string) => owner.filter((_, index) => slots[index] === tag);
  const hm = picked("HM").reduce((sum, code) => sum + credits(code), 0);
  const bp = picked("BP").length;
  const bd = picked("BD").length;
  return { hm, bp, bd, ok: hm >= hmNeed && bp >= bpNeed && bd >= bdNeed };
}

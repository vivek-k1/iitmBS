"use client";

import { useEffect, useState } from "react";
import { currentTermIndex, termId, termIndex, termLabel, type DegreePlan, type PlanCatalogItem, type computePlan, type gradeScale } from "@/lib/planner";
import type { DegreeFile } from "@/lib/types";

type Model = ReturnType<typeof computePlan>;
type Check = { label: string; met: boolean | null; action?: string; unneeded?: boolean };
type Milestone = { id: string; label: string; checks: Check[] };

export function milestoneChecks(plan: DegreePlan, model: Model, rules: DegreeFile, catalog: PlanCatalogItem[], pass: ReturnType<typeof gradeScale>["pass"]) {
  const { eligibility, checkpoints } = rules;
  const start = termIndex(plan.start);
  const current = currentTermIndex();
  const applies = start >= termIndex(checkpoints.since);
  const projects = new Set(catalog.filter((item) => item.kind === "project").map((item) => item.c));
  const required = (label: string, part: Pick<Model["foundation"], "complete" | "missing">): Check => ({
    label: part.complete ? label : `${label} · ${part.missing.join(", ")} remaining`,
    met: part.complete,
    action: part.missing[0] ? `Record a passing grade for ${part.missing[0]}.` : undefined,
  });
  const minimum = (name: string, value: number | null, target: number): Check => ({
    label: `${name} · ${value ?? "-"} of ${target}`,
    met: value === null ? null : value >= target,
  });
  const cgpa = (name: string, value: number | null, target: number): Check => ({
    label: `${name} · ${value?.toFixed(2) ?? "-"} / ${target.toFixed(2)} minimum`,
    met: value === null ? null : value >= target,
  });
  const credits = (id: string, adjustment = 0) => minimum("Credits counted", model.total,
    (rules.milestones.find((item) => item.id === id)?.credits ?? 0) - adjustment);
  function datedPasses(codes: string[], end: number, project: boolean) {
    return codes.filter((code) => model.firstPass[code] <= end && projects.has(code) === project).length;
  }
  const foundationCheckpoints: Check[] = applies
    ? checkpoints.foundation.map(({ term, courses }) => {
      const end = start + term - 1;
      const passed = datedPasses(rules.foundation, end, false);
      return {
        label: `Foundation T${term} · ${passed} of ${courses} courses by ${termLabel(termId(end))}`,
        met: passed >= courses ? true : end < current ? false : null,
      };
    })
    : [{ label: start < 0 ? "Set your joining term to check the Foundation checkpoints." : "The May 2024 Foundation checkpoints do not apply to your joining term.", met: null, unneeded: start >= 0 }];
  const firstDiploma = Math.min(...model.diplomaCodes.map((code) => model.firstAttempt[code] ?? Infinity));
  const undatedDiploma = model.diplomaCodes.find((code) => pass[plan.grades[code]] && model.firstPass[code] == null);
  const undatedDegreeRequirement = [...rules.foundation, ...model.diplomaCodes]
    .map((code) => model.covered[code] || code)
    .find((code) => pass[plan.grades[code]] && model.firstPass[code] == null);
  const diploma = checkpoints.diploma;
  const diplomaCheckpoints: Check[] = firstDiploma >= termIndex(checkpoints.since) && Number.isFinite(firstDiploma)
    ? Array.from({ length: Math.floor(diploma.max_terms / diploma.every) }, (_, index) => {
      const period = index + 1;
      const term = diploma.every * period;
      const end = firstDiploma + term - 1;
      const courses = datedPasses(model.diplomaCodes, end, false);
      const doneProjects = datedPasses(model.diplomaCodes, end, true);
      const needCourses = diploma.courses * period;
      const needProjects = diploma.projects * period;
      return {
        label: `Diploma T${term} · ${courses}/${needCourses} courses and ${doneProjects}/${needProjects} projects by ${termLabel(termId(end))}${period === 1 ? " (first checkpoint)" : ""}`,
        met: courses >= needCourses && doneProjects >= needProjects ? true : end < current ? false : null,
      };
    })
    : [{ label: Number.isFinite(firstDiploma) ? "The May 2024 Diploma checkpoints do not apply to your first Diploma term." : "Add a dated Diploma attempt to check progress every three terms.", met: null, unneeded: Number.isFinite(firstDiploma),
      action: !Number.isFinite(firstDiploma) && undatedDiploma ? `Assign ${undatedDiploma} to its term.` : undefined }];

  function deadline(name: string, codes: string[], beginning: number, limit: number): Check {
    const end = beginning + limit - 1;
    const dates = codes.map((code) => model.firstPass[model.covered[code] || code]);
    return {
      label: `${name} · ${limit} terms${Number.isFinite(end) && beginning >= 0 ? `, through ${termLabel(termId(end))}` : ""}`,
      met: !Number.isFinite(beginning) || beginning < 0 ? null
        : dates.some((date) => date > end) ? false
        : dates.every((date) => date != null) ? true
        : end < current && codes.some((code) => !model.covered[code] && !pass[model.grades[code]]) ? false : null,
    };
  }
  const foundation = required("Foundation courses", model.foundation);
  const prog = required("Diploma in Programming", model.dipProg);
  const ds = required("Diploma in Data Science", model.dipDs);
  const progDeficit = model.dipProg.need - model.dipProg.got;
  const dsDeficit = model.dipDs.need - model.dipDs.got;
  const degreeEntry: Check[] = [
    { label: "Foundation and both diplomas, including projects", met: model.flags.both_diplomas,
      action: (model.dipProg.missing[0] || model.dipDs.missing[0]) ? `Record a passing grade for ${model.dipProg.missing[0] || model.dipDs.missing[0]}.` : undefined },
    cgpa("Diploma CGPA including Foundation", model.diplomaCgpa, eligibility.degree_entry.diploma_cgpa),
    model.projectCgpa === null && model.degreeEntry
      ? { label: "All project requirements covered by older integrated projects", met: true }
      : cgpa("Diploma project CGPA", model.projectCgpa, eligibility.degree_entry.project_cgpa),
    ...(model.entryLimitApplies ? [{
      label: `Foundation and both diplomas within ${eligibility.degree_entry.limit_terms} terms (May 2026 entrants onward)`,
      met: model.degreeDeadlineMet,
      action: model.degreeDeadlineMet === null && undatedDegreeRequirement ? `Assign ${undatedDegreeRequirement} to its term.` : undefined,
    }] : []),
  ];
  const checkById: Record<string, Check[]> = {
    foundation: [
      foundation,
      credits("foundation"),
      deadline("Foundation time limit", rules.foundation, start, eligibility.level_max_terms),
      ...foundationCheckpoints,
    ],
    one_diploma: [
      foundation, { label: "At least one diploma complete", met: model.dipProg.complete || model.dipDs.complete },
      credits("one_diploma", Math.max(model.dipProg.complete ? progDeficit : 0, model.dipDs.complete ? dsDeficit : 0)),
    ],
    both_diplomas: [
      foundation, prog, ds,
      credits("both_diplomas", model.bscNeed - rules.bsc_elective_credits),
      deadline("Both diplomas time limit", model.diplomaCodes, firstDiploma, diploma.max_terms),
      ...diplomaCheckpoints,
    ],
    bsc: [
      ...degreeEntry, required("Degree core", model.cores),
      minimum("BSc elective credits", model.bscEl + model.nptelBsc, model.bscNeed),
      credits("bsc"),
      minimum("Terms since joining", model.termsElapsed, eligibility.min_terms.bsc),
    ],
    bs: [
      { label: "BSc requirements complete", met: model.flags.bsc },
      minimum("BS elective credits", model.bsEl + model.nptelBs + model.appBs, rules.bs_elective_credits),
      minimum("Humanities and management credits", model.streams.hm, rules.bs_rules.hm_credits),
      minimum("Level 4+ programming courses", model.streams.bp, rules.bs_rules.bp_l4),
      minimum("Level 4+ data science courses", model.streams.bd, rules.bs_rules.bd_l4),
      credits("bs"),
      minimum("Terms since joining", model.termsElapsed, eligibility.min_terms.bs),
    ],
    pg: [
      { label: "BS requirements complete", met: model.flags.bs },
      required("Postgraduate core", model.pgCore),
      minimum("Postgraduate elective credits", model.pgEl.got, rules.pg_elective_credits),
      credits("pg"),
      cgpa("CGPA", model.cgpa, rules.pg_cgpa_min),
    ],
    mtech: [
      { label: "PG Diploma requirements complete", met: model.flags.pg }, required("MTech project", model.mtech), credits("mtech"),
    ],
  };
  return [
    { id: "diploma-entry", label: "Diploma entry", checks: [foundation, ...foundationCheckpoints] },
    { id: "degree-entry", label: "Degree entry", checks: [...degreeEntry, ...diplomaCheckpoints] },
    ...rules.milestones.map(({ id, label }) => ({ id, label, checks: checkById[id] || [] })),
  ] satisfies Milestone[];
}

export function nextPlannerAction(plan: DegreePlan, model: Model, milestones: Milestone[]) {
  const ids = [
    !model.foundation.complete ? "diploma-entry" : null,
    !model.degreeEntry || model.degreeDeadlineMet !== true ? "degree-entry" : null,
    ...(["bsc", "bs", "pg", "mtech"] as const).filter((id) => !model.flags[id]),
  ];
  const next = milestones.find((item) => item.id === ids.find(Boolean));
  if (!next) return { label: "All milestones met", action: null, id: null };
  const open = next.checks.filter((check) => check.met === false || (check.met === null && check.action));
  const issue = open.find((check) => check.action) ?? open[0];
  return {
    id: next.id,
    label: `${next.label}${open.length ? ` · ${open.length} ${open.length === 1 ? "requirement" : "requirements"} remaining` : ""}`,
    action: !plan.start ? "Choose your start year and term." : issue?.action ?? issue?.label ?? "Review the remaining eligibility checks.",
  };
}

export function PlannerEligibility({ model, rules, scale, milestones, selected, onSelect }: {
  model: Model; rules: DegreeFile; scale: ReturnType<typeof gradeScale>;
  milestones: Milestone[]; selected: string; onSelect: (id: string) => void;
}) {
  const [expected, setExpected] = useState("B");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("companion-eligibility") || "{}");
      if (scale.pass[saved.goal]) setExpected(saved.goal);
    } catch { /* use the default grade */ }
  }, [scale]);
  const active = milestones.find((item) => item.id === selected) || milestones[0];
  const remaining = Math.max(0, (rules.milestones.find((item) => item.id === "bs")?.credits || 0) - model.gradedCredits - model.nptelBsc - model.nptelBs - model.appBs);
  const projected = model.cgpa !== null ? (model.cgpa * model.gradedCredits + scale.gp[expected] * remaining) / (model.gradedCredits + remaining) : null;
  return (
    <section className="panel p-4" aria-labelledby="planner-eligibility">
      <h2 id="planner-eligibility" tabIndex={-1} className="scroll-mt-24 text-xl">Progress &amp; eligibility</h2>
      <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Milestones">
        {milestones.map((item) => (
          <button key={item.id} type="button" aria-pressed={item.id === active.id} onClick={() => onSelect(item.id)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs ${active.id === item.id ? "border-accent bg-hover text-accent" : "border-line text-muted hover:bg-hover"}`}>
            {item.label}
          </button>
        ))}
      </div>
      <h3 className="mt-3 text-lg">{active.label}</h3>
      <ul className="mt-1 divide-y divide-line text-sm">
        {active.checks.map((check) => (
          <li key={check.label} className="flex items-start gap-2 py-2">
            <span className={`shrink-0 rounded px-1.5 py-0.5 text-xs ${check.met ? "bg-good/10 text-good" : "bg-canvas text-muted"}`}>
              {check.met === true ? "Met" : check.met === false ? "Open" : check.unneeded ? "Not needed" : "Pending"}
            </span>
            <span>{check.label}</span>
          </li>
        ))}
      </ul>
      <details className="mt-2 border-t border-line pt-2 text-sm">
        <summary className="cursor-pointer">CGPA projection and term rules</summary>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label>Expected grade{" "}
            <select className="border border-line px-2 py-1" value={expected} onChange={(event) => {
              const goal = event.target.value;
              setExpected(goal);
              try { localStorage.setItem("companion-eligibility", JSON.stringify({ goal })); } catch { /* keep the session value */ }
            }}>
              {Object.keys(scale.pass).map((grade) => <option key={grade}>{grade}</option>)}
            </select>
          </label>
          <p>Projected BS CGPA <strong>{projected?.toFixed(2) ?? "-"}</strong></p>
        </div>
        <p className="mt-2 text-muted">The programme limit is {rules.eligibility.max_terms} terms, including breaks and RKA terms. Your course cap depends on your CCC.</p>
        <p className="mt-1 text-muted">Record the terms of past attempts to check dates and older integrated projects. Confirm the stream separately for any NPTEL humanities or management credits.</p>
      </details>
    </section>
  );
}

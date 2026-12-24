import { createAccountSync, mergeFields, type BrowserStorage, type SyncCloud, type SyncLock, type SyncStatus } from "./account-sync";
import { EMPTY_PLAN, restoreDegreePlan, storeDegreePlan, type DegreePlan, type gradeScale, type TermRecord } from "./planner";

export type PlannerSyncStatus = SyncStatus;
export type PlannerCloud = SyncCloud<DegreePlan, string | null>;
export type GradeConflict = { term: string; code: string; local?: string; remote?: string };

function findGradeConflicts(before: DegreePlan | null, change: DegreePlan, incoming: DegreePlan | null) {
  const base = restoreDegreePlan(before) ?? EMPTY_PLAN;
  const local = restoreDegreePlan(change) ?? EMPTY_PLAN;
  const remote = restoreDegreePlan(incoming) ?? EMPTY_PLAN;
  const conflicts: GradeConflict[] = [];
  for (const term of new Set(["", ...Object.keys(base.terms), ...Object.keys(local.terms)])) {
    const grades = term ? local.terms[term] ?? {} : local.grades;
    const original = term ? base.terms[term] ?? {} : base.grades;
    const synced = term ? remote.terms[term] ?? {} : remote.grades;
    for (const code of new Set([...Object.keys(original), ...Object.keys(grades)])) {
      if (code.startsWith("_") || grades[code] === original[code] || synced[code] === original[code] || grades[code] === synced[code]) continue;
      conflicts.push({ term, code, local: grades[code] as string | undefined, remote: synced[code] as string | undefined });
    }
  }
  return conflicts;
}

export function createPlannerSync(storage: BrowserStorage, lock: SyncLock, scale: ReturnType<typeof gradeScale>, nptelMax: number) {
  const store = (plan: DegreePlan) => storeDegreePlan(plan, scale, { nptel_max: nptelMax });
  function withGrade(saved: DegreePlan | null | undefined, { term, code }: GradeConflict, grade?: string) {
    const plan = restoreDegreePlan(saved ?? null) ?? EMPTY_PLAN;
    const grades = { ...(term ? plan.terms[term] : plan.grades) };
    if (grade === undefined) delete grades[code];
    else grades[code] = grade;
    return store(term ? { ...plan, terms: { ...plan.terms, [term]: grades } } :
      { ...plan, grades: grades as DegreePlan["grades"] });
  }
  function merge(before: DegreePlan | null, change: DegreePlan, incoming: DegreePlan | null) {
    const base = restoreDegreePlan(before) ?? EMPTY_PLAN;
    const local = restoreDegreePlan(change) ?? EMPTY_PLAN;
    const remote = restoreDegreePlan(incoming) ?? EMPTY_PLAN;
    const terms = { ...remote.terms };
    for (const id of new Set([...Object.keys(base.terms), ...Object.keys(local.terms)])) {
      const term = mergeFields<TermRecord[string]>(base.terms[id] ?? {}, local.terms[id] ?? {}, terms[id] ?? {});
      if (Object.keys(term).length) terms[id] = term;
      else delete terms[id];
    }
    const plan: DegreePlan = {
      start: local.start === base.start ? remote.start : local.start,
      track: local.track === base.track ? remote.track : local.track,
      nptel: local.nptel === base.nptel ? remote.nptel : local.nptel,
      apprenticeship: local.apprenticeship === base.apprenticeship ? remote.apprenticeship : local.apprenticeship,
      grades: mergeFields(base.grades, local.grades, remote.grades),
      terms,
    };
    return store(plan);
  }

  const sync = createAccountSync<DegreePlan, string | null, GradeConflict>("companion-degree-plan", storage, merge, lock, findGradeConflicts);
  return {
    ...sync,
    status: (owner?: string) => {
      const status = sync.status(owner ?? "guest");
      return !owner && status !== "memory" ? "local" : status;
    },
    async get(owner?: string, cloud?: PlannerCloud) {
      if (owner) return sync.get(owner, cloud);
      const guest = sync.cached("guest");
      if (guest) return guest;
      try { return JSON.parse(storage.getItem("companion-degree-plan") || "null") as DegreePlan | null; }
      catch { return null; }
    },
    save: (plan: DegreePlan, owner?: string, cloud?: PlannerCloud, previous?: DegreePlan) =>
      sync.save(owner ?? "guest", plan, Boolean(owner), cloud, previous),
    getGradeConflicts(owner?: string) {
      if (!owner) return [];
      const local = restoreDegreePlan(sync.cached(owner));
      return sync.conflicts(owner).map((conflict) => ({
        ...conflict,
        local: (conflict.term ? local?.terms[conflict.term]?.[conflict.code] : local?.grades[conflict.code]) as string | undefined,
      }));
    },
    resolveGradeConflict(owner: string, choice: GradeConflict, useRemote: boolean, cloud?: PlannerCloud) {
      sync.resolveConflict(owner, (saved) => {
        const conflict = saved.conflicts?.find(({ term, code, remote }) => term === choice.term && code === choice.code && remote === choice.remote);
        if (!conflict) return null;
        return {
          ...saved,
          base: withGrade(saved.base, conflict, conflict.remote),
          plan: useRemote ? withGrade(saved.plan, conflict, conflict.remote) : saved.plan,
          conflicts: saved.conflicts?.filter((item) => item !== conflict),
        };
      }, cloud);
    },
  };
}

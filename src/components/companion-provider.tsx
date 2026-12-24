"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Session, SupabaseClient, User } from "@supabase/supabase-js";
import { SITE_URL, supabaseEnabled } from "@/lib/config";
import { browserClient } from "@/lib/supabase";
import type { DegreePlan, gradeScale } from "@/lib/planner";
import { createPlannerSync, type GradeConflict, type PlannerSyncStatus } from "@/lib/planner-sync";
import { createAccountSync, mergeFields, type SyncStatus } from "@/lib/account-sync";
import { enrollmentCloud, plannerCloud, scoresCloud, type Scores } from "@/lib/companion-cloud";

type Prog = { done: Record<string, 1>; last: string | null };
type Profile = { id: string; display_name: string | null; is_iitm: boolean; role: "student" | "moderator" | "admin" };

type Companion = {
  ready: boolean;
  degreePlanReady: boolean;
  plannerStatus: PlannerSyncStatus;
  enabled: boolean;
  user: User | null;
  profile: Profile | null;
  sync: "local" | "syncing" | "synced";
  term: string;
  enrollments: string[];
  setEnrollments: (codes: string[]) => void;
  isDone: (code: string, key: string) => boolean;
  watchedCount: (code: string, keys: string[]) => number;
  toggle: (code: string, key: string, on?: boolean) => void;
  setMany: (code: string, keys: string[], on: boolean) => void;
  remember: (code: string, key: string | null) => void;
  lastKey: (code: string) => string | null;
  signIn: () => void;
  signOut: () => void;
  getScores: (code: string) => Promise<Record<string, number> | null>;
  setScore: (code: string, input: string, mark: number | undefined) => void;
  getEnrollmentStatus: () => SyncStatus;
  getScoreStatus: (code: string) => SyncStatus;
  subscribeToCourseSync: (notify: () => void) => () => void;
  getDegreePlan: () => Promise<DegreePlan | null>;
  setDegreePlan: (plan: DegreePlan, previous?: DegreePlan) => Promise<void>;
  subscribeToPlanner: (notify: () => void) => () => void;
  cachedDegreePlan: () => DegreePlan | null;
  getGradeConflicts: () => GradeConflict[];
  resolveGradeConflict: (conflict: GradeConflict, useRemote: boolean) => void;
  client: SupabaseClient | null;
};

const Ctx = createContext<Companion | null>(null);
const progressPrefix = (owner: string) => `companion-account-progress-${owner}-`;
const DEGREE_OWNER = "companion-degree-plan-owner";
const HAS_SIGNED_IN = "companion-has-signed-in";
const browserStorage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
  key: (index: number) => localStorage.key(index),
  get length() { return localStorage.length; },
};

async function syncLock(key: string, task: () => Promise<void>) {
  if (navigator.locks) await navigator.locks.request(key, task);
  else await task();
}

function mergeEnrollments(base: string[] | null, local: string[], remote: string[] | null) {
  const before = new Set(base);
  const after = new Set(local);
  return [...new Set([...(remote ?? []).filter((code) => !before.has(code) || after.has(code)), ...local.filter((code) => !before.has(code))])];
}

function lsGet<T>(key: string, fallback: T): T {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value == null ? fallback : value as T;
  } catch {
    return fallback;
  }
}
function lsSet(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

function legacyGuestData() {
  try {
    return !localStorage.getItem(HAS_SIGNED_IN) && !lsGet(DEGREE_OWNER, null) &&
      !Object.keys(localStorage).some((key) => key.startsWith("companion-synced-"));
  } catch { return false; }
}

function plannerOwner(userId?: string) {
  return userId || (!navigator.onLine ? lsGet<string | undefined>(DEGREE_OWNER, undefined) : undefined);
}

const initialPlannerStatus = (): PlannerSyncStatus => "local";

function readAllProgress(owner: string, prefix = progressPrefix(owner)) {
  const out: Record<string, Prog> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const prog = lsGet<Prog | null>(key, null);
      if (prog?.done) out[key.slice(prefix.length)] = { done: prog.done, last: prog.last ?? null };
    }
  } catch { /* ignore */ }
  return out;
}

export function CompanionProvider({ term, plannerScale, nptelMax, children }: {
  term: string; plannerScale: ReturnType<typeof gradeScale>; nptelMax: number; children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [degreePlanReady, setDegreePlanReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sync, setSync] = useState<Companion["sync"]>("local");
  const [progress, setProgress] = useState<Record<string, Prog>>({});
  const [enrollments, setEnrollState] = useState<string[]>([]);
  const clientRef = useRef<SupabaseClient | null>(null);
  const plannerSync = useMemo(() => createPlannerSync(browserStorage, syncLock, plannerScale, nptelMax), [plannerScale, nptelMax]);
  const enrollmentSync = useMemo(() => createAccountSync<string[], null>(`companion-account-enroll-${term}`, browserStorage, mergeEnrollments, syncLock), [term]);
  const scoresSync = useMemo(() => createAccountSync<Scores, string | null>(
    `companion-account-scores-${term}`, browserStorage, (base, local, remote) => mergeFields(base ?? {}, local, remote ?? {}), syncLock,
  ), [term]);
  const shadow = useRef<Record<string, Record<string, 1>>>({});
  const pushTimers = useRef<Record<string, number>>({});
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const enabled = supabaseEnabled();
  const userId = user?.id;
  const activeOwner = useRef<string | null>(null);

  function writeProg(code: string, prog: Prog) {
    lsSet(progressPrefix(userId ?? "guest") + code, prog);
    setProgress((prev) => ({ ...prev, [code]: prog }));
  }

  function push(code: string, prog: Prog) {
    const client = clientRef.current;
    const uid = user?.id;
    if (!client || !uid) return;
    window.clearTimeout(pushTimers.current[code]);
    pushTimers.current[code] = window.setTimeout(async () => {
      if (activeOwner.current !== uid) return;
      const doneNow = { ...(prog.done || {}) };
      const sv = shadow.current[code] || {};
      const added = Object.keys(doneNow).filter((key) => !sv[key]);
      const removed = Object.keys(sv).filter((key) => !doneNow[key]);
      if (added.length) {
        await client.from("lecture_progress").upsert(
          added.map((lecture_key) => ({ user_id: uid, course_code: code, lecture_key })),
          { onConflict: "user_id,course_code,lecture_key", ignoreDuplicates: true },
        );
      }
      if (removed.length) {
        await client.from("lecture_progress").delete().eq("user_id", uid).eq("course_code", code).in("lecture_key", removed);
      }
      if (activeOwner.current === uid) shadow.current[code] = doneNow;
    }, 1500);
  }

  useEffect(() => {
    const client = enabled ? browserClient() : null;
    clientRef.current = client;
    let stop = false;
    let currentOwner: string | null | undefined;
    let generation = 0;

    async function boot(session: Session | null) {
      if (stop) return;
      const nextUser = session?.user ?? null;
      const owner = nextUser?.id ?? null;
      if (currentOwner === owner) return;
      currentOwner = owner;
      activeOwner.current = owner;
      const run = ++generation;
      const isCurrent = () => !stop && generation === run;
      if (owner) {
        lsSet(DEGREE_OWNER, owner);
        lsSet(HAS_SIGNED_IN, true);
      }
      Object.values(pushTimers.current).forEach((timer) => window.clearTimeout(timer));
      pushTimers.current = {};
      shadow.current = {};
      setProfile(null);
      setUser(nextUser);
      if (!owner && legacyGuestData()) {
        const oldPicks = lsGet<string[] | null>(`companion-enroll-${term}`, null);
        if (oldPicks && !enrollmentSync.cached("guest")) void enrollmentSync.save("guest", oldPicks, false);
        const progress = { ...readAllProgress("guest", "companion-progress-"), ...readAllProgress("guest") };
        Object.entries(progress).forEach(([code, value]) => lsSet(progressPrefix("guest") + code, value));
      }
      setProgress(readAllProgress(owner ?? "guest"));
      setEnrollState(enrollmentSync.cached(owner ?? "guest") ?? []);
      setDegreePlanReady(true);
      setReady(true);
      if (!client || !owner) {
        setSync("local");
        return;
      }

      setSync("syncing");
      const [profileRow, pulled, codes] = await Promise.all([
        client.from("profiles").select("id, display_name, is_iitm, role").eq("id", owner).maybeSingle(),
        client.from("lecture_progress").select("course_code, lecture_key").eq("user_id", owner),
        enrollmentSync.get(owner, enrollmentCloud(client, owner, term)),
      ]);
      if (!isCurrent()) return;
      setProfile((profileRow.data as Profile) || null);
      setEnrollState(enrollmentSync.cached(owner) ?? codes ?? []);
      const local = readAllProgress(owner);
      (pulled.data || []).forEach((row: { course_code: string; lecture_key: string }) => {
        shadow.current[row.course_code] ??= {};
        shadow.current[row.course_code][row.lecture_key] = 1;
        const prog = local[row.course_code] ??= { done: {}, last: null };
        prog.done[row.lecture_key] = 1;
      });
      Object.entries(local).forEach(([code, prog]) => lsSet(progressPrefix(owner) + code, prog));
      setProgress(local);
      setSync(pulled.error || codes === null ? "local" : "synced");
    }

    if (!client) {
      void boot(null);
      return;
    }
    const { data: sub } = client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") lsSet(DEGREE_OWNER, null);
      void boot(session);
    });
    return () => {
      stop = true;
      sub.subscription.unsubscribe();
    };
  }, [enabled, term, enrollmentSync]);

  useEffect(() => {
    const client = clientRef.current;
    if (!client || !userId) return;
    const owner = userId;
    const retry = () => {
      if (!navigator.onLine || activeOwner.current !== owner) return;
      void plannerSync.retry(owner, plannerCloud(client, owner));
      void enrollmentSync.retry(owner, enrollmentCloud(client, owner, term)).then(() => {
        if (activeOwner.current !== owner) return;
        const saved = enrollmentSync.cached(owner);
        if (saved) setEnrollState((current) => current === saved || (current.length === saved.length &&
          current.every((code, index) => code === saved[index])) ? current : saved);
      });
      for (const id of scoresSync.pendingIds(owner + ":")) {
        void scoresSync.retry(id, scoresCloud(client, owner, term, id.slice(owner.length + 1)));
      }
    };
    retry();
    window.addEventListener("online", retry);
    window.addEventListener("focus", retry);
    const timer = window.setInterval(retry, 30_000);
    return () => {
      window.removeEventListener("online", retry);
      window.removeEventListener("focus", retry);
      window.clearInterval(timer);
    };
  }, [enrollmentSync, plannerSync, scoresSync, term, userId]);
  const getPlannerStatus = useCallback(() => plannerSync.status(plannerOwner(userId)), [plannerSync, userId]);
  const plannerStatus = useSyncExternalStore(plannerSync.subscribe, getPlannerStatus, initialPlannerStatus);
  const getDegreePlan = useCallback(() => {
    const client = clientRef.current;
    return plannerSync.get(plannerOwner(userId), client && userId ? plannerCloud(client, userId) : undefined);
  }, [plannerSync, userId]);
  const setDegreePlan = useCallback((plan: DegreePlan, previous?: DegreePlan) => {
    if ((userId ?? null) !== activeOwner.current) return Promise.resolve();
    const client = clientRef.current;
    return plannerSync.save(plan, plannerOwner(userId), client && userId ? plannerCloud(client, userId) : undefined, previous);
  }, [plannerSync, userId]);
  const cachedDegreePlan = useCallback(() => plannerSync.cached(plannerOwner(userId) ?? "guest"), [plannerSync, userId]);
  const getGradeConflicts = useCallback(() => plannerSync.getGradeConflicts(userId), [plannerSync, userId]);
  const resolveGradeConflict = useCallback((conflict: GradeConflict, useRemote: boolean) => {
    if (!userId || userId !== activeOwner.current) return;
    const client = clientRef.current;
    plannerSync.resolveGradeConflict(userId, conflict, useRemote, client ? plannerCloud(client, userId) : undefined);
  }, [plannerSync, userId]);
  const getScores = useCallback((code: string) => {
    const client = clientRef.current;
    const id = `${userId ?? "guest"}:${code}`;
    if (!userId && !scoresSync.cached(id) && legacyGuestData()) {
      const old = lsGet<Scores | null>(`companion-scores-${term}-${code}`, null);
      if (old) void scoresSync.save(id, old, false);
    }
    return scoresSync.get(id, client && userId ? scoresCloud(client, userId, term, code) : undefined);
  }, [scoresSync, term, userId]);
  const setScore = useCallback((code: string, input: string, mark: number | undefined) => {
    if ((userId ?? null) !== activeOwner.current) return;
    const client = clientRef.current;
    const id = `${userId ?? "guest"}:${code}`;
    const next = { ...scoresSync.cached(id) };
    if (mark === undefined) delete next[input];
    else next[input] = mark;
    void scoresSync.save(id, next, Boolean(userId), client && userId ? scoresCloud(client, userId, term, code) : undefined);
  }, [scoresSync, term, userId]);
  const getEnrollmentStatus = useCallback(() => {
    const status = enrollmentSync.status(userId ?? "guest");
    return userId || status === "memory" ? status : "local";
  }, [enrollmentSync, userId]);
  const getScoreStatus = useCallback((code: string) => {
    const status = scoresSync.status(`${userId ?? "guest"}:${code}`);
    return userId || status === "memory" ? status : "local";
  }, [scoresSync, userId]);
  const subscribeToCourseSync = useCallback((notify: () => void) => {
    const stopEnrollments = enrollmentSync.subscribe(notify);
    const stopScores = scoresSync.subscribe(notify);
    return () => { stopEnrollments(); stopScores(); };
  }, [enrollmentSync, scoresSync]);

  const api = useMemo<Companion>(() => ({
    ready,
    degreePlanReady: !enabled || degreePlanReady,
    plannerStatus,
    enabled,
    user,
    profile,
    sync: user ? sync : "local",
    term,
    enrollments,
    client: clientRef.current,
    setEnrollments: (codes) => {
      if ((userId ?? null) !== activeOwner.current) return;
      const client = clientRef.current;
      const owner = userId ?? "guest";
      const cloud = client && userId ? enrollmentCloud(client, userId, term) : undefined;
      const saved = enrollmentSync.save(owner, codes, Boolean(userId), cloud, enrollments);
      setEnrollState(enrollmentSync.cached(owner) ?? codes);
      void saved.then(() => {
        if ((userId ?? null) === activeOwner.current) setEnrollState(enrollmentSync.cached(owner) ?? codes);
      });
    },
    isDone: (code, key) => !!progress[code]?.done?.[key],
    watchedCount: (code, keys) => keys.filter((key) => progress[code]?.done?.[key]).length,
    toggle: (code, key, on) => {
      const prog = progressRef.current[code] || { done: {}, last: null };
      const next = { done: { ...prog.done }, last: key };
      const value = on ?? !next.done[key];
      if (value) next.done[key] = 1;
      else delete next.done[key];
      writeProg(code, next);
      push(code, next);
    },
    setMany: (code, keys, on) => {
      const prog = progressRef.current[code] || { done: {}, last: null };
      const next = { done: { ...prog.done }, last: prog.last };
      keys.forEach((key) => {
        if (on) next.done[key] = 1;
        else delete next.done[key];
      });
      writeProg(code, next);
      push(code, next);
    },
    remember: (code, key) => {
      const prog = progressRef.current[code] || { done: {}, last: null };
      writeProg(code, { ...prog, last: key });
    },
    lastKey: (code) => progress[code]?.last ?? null,
    signIn: () => {
      // Keep users on this site after Google; never fall back to the old Companion URL.
      const here = window.location.href.split("#")[0];
      let redirectTo = here;
      try {
        const site = new URL(SITE_URL);
        const now = new URL(here);
        if (now.origin !== site.origin) redirectTo = site.origin + (now.pathname || "/") + now.search;
        else redirectTo = here;
      } catch { /* use here */ }
      clientRef.current?.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
    },
    signOut: () => {
      lsSet(DEGREE_OWNER, null);
      clientRef.current?.auth.signOut().then(() => window.location.reload());
    },
    getScores,
    setScore,
    getEnrollmentStatus,
    getScoreStatus,
    subscribeToCourseSync,
    getDegreePlan,
    setDegreePlan,
    subscribeToPlanner: plannerSync.subscribe,
    cachedDegreePlan,
    getGradeConflicts,
    resolveGradeConflict,
  }), [ready, degreePlanReady, plannerStatus, enabled, user, userId, profile, sync, term, enrollments, progress, enrollmentSync, getScores, setScore, getEnrollmentStatus, getScoreStatus, subscribeToCourseSync, getDegreePlan, setDegreePlan, plannerSync, cachedDegreePlan, getGradeConflicts, resolveGradeConflict]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useCompanion() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCompanion must be used inside CompanionProvider");
  return ctx;
}

import type { SupabaseClient } from "@supabase/supabase-js";
import { BOOKMARKS_KEY } from "./types";
import { LISTS_KEY as LISTS, MISTAKES_KEY } from "./collect";

const ATTEMPT = "companion-pyq-attempt-";
const BEST = "companion-pyq-best-";
const OWNER = "companion-pyq-owner";
export const PYQ_SYNC_EVENT = "companion-pyq-synced";
/** Unfinished attempts kept in the account; older ones stay on the device only. */
const MAX_ATTEMPTS = 25;

type Best = { earned: number; max: number };
type Attempt = { responses?: Record<string, { optionIds: string[]; nat: string; status: string }>; submitted?: boolean; updatedAt?: number; [key: string]: unknown };
export type PyqData = {
  best: Record<string, Best>;
  attempts: Record<string, Attempt>;
  bookmarks: string[];
  mistakes: string[];
  listsAt: number;
};

function parse<T>(text: string | null, fallback: T): T {
  try { return text ? JSON.parse(text) as T : fallback; } catch { return fallback; }
}

export function readLocal(): PyqData {
  const data: PyqData = { best: {}, attempts: {}, bookmarks: [], mistakes: [], listsAt: 0 };
  if (typeof localStorage === "undefined") return data;
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i) || "";
    if (key.startsWith(BEST)) {
      const best = parse<Best | null>(localStorage.getItem(key), null);
      if (best && typeof best.earned === "number") data.best[key.slice(BEST.length)] = best;
    } else if (key.startsWith(ATTEMPT)) {
      const attempt = parse<Attempt | null>(localStorage.getItem(key), null);
      if (attempt) data.attempts[key.slice(ATTEMPT.length)] = attempt;
    }
  }
  data.bookmarks = parse<string[]>(localStorage.getItem(BOOKMARKS_KEY), []);
  data.mistakes = parse<string[]>(localStorage.getItem(MISTAKES_KEY), []);
  data.listsAt = Number(localStorage.getItem(LISTS) || 0);
  return data;
}

function ratio(best?: Best) {
  return best && best.max ? best.earned / best.max : -1;
}

export function mergeData(a: PyqData, b: PyqData): PyqData {
  const best: Record<string, Best> = { ...a.best };
  Object.entries(b.best).forEach(([id, value]) => { if (ratio(value) > ratio(best[id])) best[id] = value; });
  const attempts: Record<string, Attempt> = { ...a.attempts };
  Object.entries(b.attempts).forEach(([id, value]) => {
    if ((value.updatedAt || 0) > (attempts[id]?.updatedAt || 0)) attempts[id] = value;
  });
  if (a.listsAt === b.listsAt) {
    // Neither side has a newer edit (for example progress made before syncing existed): keep both.
    return { best, attempts, bookmarks: [...new Set([...a.bookmarks, ...b.bookmarks])], mistakes: [...new Set([...a.mistakes, ...b.mistakes])], listsAt: a.listsAt };
  }
  const lists = b.listsAt > a.listsAt ? b : a;
  return { best, attempts, bookmarks: lists.bookmarks, mistakes: lists.mistakes, listsAt: lists.listsAt };
}

function forCloud(data: PyqData): PyqData {
  const open = Object.entries(data.attempts)
    .filter(([, attempt]) => !attempt.submitted && Object.values(attempt.responses || {}).some((r) => r.optionIds?.length || r.nat))
    .sort(([, x], [, y]) => (y.updatedAt || 0) - (x.updatedAt || 0))
    .slice(0, MAX_ATTEMPTS);
  return { ...data, attempts: Object.fromEntries(open) };
}

function writeLocal(data: PyqData) {
  try {
    Object.entries(data.best).forEach(([id, value]) => localStorage.setItem(BEST + id, JSON.stringify(value)));
    Object.entries(data.attempts).forEach(([id, value]) => {
      const current = parse<Attempt | null>(localStorage.getItem(ATTEMPT + id), null);
      if ((value.updatedAt || 0) > (current?.updatedAt || 0)) localStorage.setItem(ATTEMPT + id, JSON.stringify(value));
    });
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(data.bookmarks));
    localStorage.setItem(MISTAKES_KEY, JSON.stringify(data.mistakes));
    localStorage.setItem(LISTS, String(data.listsAt));
  } catch { /* storage full: the cloud copy still has it */ }
}

function clearLocal() {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i) || "";
    if (key.startsWith(BEST) || key.startsWith(ATTEMPT)) keys.push(key);
  }
  [...keys, BOOKMARKS_KEY, MISTAKES_KEY, LISTS].forEach((key) => localStorage.removeItem(key));
}

let running: Promise<boolean> | null = null;

/**
 * Merge this browser's PYQ progress with the signed-in student's account row.
 * Progress left in the browser by a different account is not uploaded.
 */
export function syncPyq(client: SupabaseClient | null, userId: string | undefined) {
  if (!client || !userId || typeof localStorage === "undefined") return Promise.resolve(false);
  running ??= (async () => {
    try {
      const owner = localStorage.getItem(OWNER);
      if (owner && owner !== userId) clearLocal();
      localStorage.setItem(OWNER, userId);
      const { data: row, error } = await client.from("pyq_progress").select("data").eq("user_id", userId).maybeSingle();
      if (error) return false;
      const remote = { best: {}, attempts: {}, bookmarks: [], mistakes: [], listsAt: 0, ...(row?.data || {}) } as PyqData;
      const merged = mergeData(remote, readLocal());
      writeLocal(merged);
      const cloud = forCloud(merged);
      if (JSON.stringify(cloud) !== JSON.stringify(remote)) {
        const { error: saveError } = await client.from("pyq_progress")
          .upsert({ user_id: userId, data: cloud, updated_at: new Date().toISOString() });
        if (saveError) return false;
      }
      window.dispatchEvent(new Event(PYQ_SYNC_EVENT));
      return true;
    } catch {
      return false;
    } finally {
      running = null;
    }
  })();
  return running;
}

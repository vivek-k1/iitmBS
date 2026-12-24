import type { SupabaseClient } from "@supabase/supabase-js";
import type { SyncCloud } from "./account-sync";
import type { DegreePlan } from "./planner";

type Version = string | null;
export type Scores = Record<string, number>;

function nextVersion(previous: Version) {
  const minimum = previous ? Date.parse(previous) + 1 : 0;
  return new Date(Math.max(Date.now(), minimum)).toISOString();
}

async function writeVersioned(
  client: SupabaseClient,
  table: "degree_plans" | "scores",
  key: Record<string, string>,
  values: Record<string, unknown>,
  version: Version,
) {
  if (!navigator.onLine) return "unavailable";
  const updated = { ...values, updated_at: nextVersion(version) };
  if (!version) {
    const { error } = await client.from(table).insert({ ...key, ...updated });
    return error?.code === "23505" ? "changed" : error ? "unavailable" : "saved";
  }
  const { data, error } = await client.from(table).update(updated)
    .match({ ...key, updated_at: version }).select("updated_at").maybeSingle();
  return error ? "unavailable" : data ? "saved" : "changed";
}

export function plannerCloud(client: SupabaseClient, owner: string): SyncCloud<DegreePlan, Version> {
  return {
    async read() {
      if (!navigator.onLine) return { available: false };
      const { data, error } = await client.from("degree_plans")
        .select("track, nptel, apprenticeship, grades, start_term, terms, updated_at").eq("user_id", owner).maybeSingle();
      if (error) {
        if (!["42703", "PGRST204"].includes(error.code)) return { available: false };
        const { data: flat } = await client.from("degree_plans")
          .select("track, nptel, apprenticeship, grades").eq("user_id", owner).maybeSingle();
        return { available: false, value: flat ? {
          grades: flat.grades || {}, track: flat.track === "dl" ? "dl" : "ba",
          nptel: flat.nptel || 0, apprenticeship: flat.apprenticeship || 0, start: "", terms: {},
        } : null };
      }
      return { available: true, version: data?.updated_at ?? null, value: data ? {
        grades: data.grades || {}, track: data.track === "dl" ? "dl" : "ba",
        nptel: data.nptel || 0, apprenticeship: data.apprenticeship || 0,
        start: data.start_term || "", terms: data.terms || {},
      } : null };
    },
    write: (plan, _previous, version) => writeVersioned(client, "degree_plans", { user_id: owner }, {
      track: plan.track, nptel: plan.nptel, apprenticeship: plan.apprenticeship, grades: plan.grades,
      start_term: plan.start || null, terms: plan.terms,
    }, version),
  };
}

export function scoresCloud(client: SupabaseClient, owner: string, term: string, code: string): SyncCloud<Scores, Version> {
  const key = { user_id: owner, term, course_code: code };
  return {
    async read() {
      if (!navigator.onLine) return { available: false };
      const { data, error } = await client.from("scores").select("inputs, updated_at").match(key).maybeSingle();
      return error ? { available: false } : { available: true, value: data?.inputs ?? {}, version: data?.updated_at ?? null };
    },
    write: (inputs, _previous, version) => writeVersioned(client, "scores", key, { inputs }, version),
  };
}

export function enrollmentCloud(client: SupabaseClient, owner: string, term: string): SyncCloud<string[], null> {
  const key = { user_id: owner, term };
  return {
    async read() {
      if (!navigator.onLine) return { available: false };
      const { data, error } = await client.from("enrollments").select("course_code").match(key);
      return error ? { available: false } : { available: true, value: data.map((row) => row.course_code), version: null };
    },
    async write(codes, previous) {
      if (!navigator.onLine) return "unavailable";
      const before = previous ?? [];
      const added = codes.filter((code) => !before.includes(code));
      const removed = before.filter((code) => !codes.includes(code));
      if (added.length) {
        const { error } = await client.from("enrollments").upsert(added.map((course_code) => ({ ...key, course_code })), {
          onConflict: "user_id,term,course_code", ignoreDuplicates: true,
        });
        if (error) return "unavailable";
      }
      if (removed.length) {
        const { error } = await client.from("enrollments").delete().match(key).in("course_code", removed);
        if (error) return "unavailable";
      }
      return "saved";
    },
  };
}

"use client";

import { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { browserClient } from "@/lib/supabase";

type Row = { name: string; solved: number; accuracy: number };

/** Course-wide PYQ leaderboard: marks earned and accuracy, ranked, under a
 * name the student chooses just for this (their sign-in name is never shown). */
export function PyqLeaderboard({ code, user }: { code: string; user: User | null | undefined }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [needsName, setNeedsName] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  async function load() {
    const client = browserClient();
    if (!client) return;
    setLoading(true);
    const { data } = await client.rpc("pyq_leaderboard", { course_code: code });
    setRows((data as Row[] | null) || []);
    setLoading(false);
  }

  async function toggle() {
    if (open) { setOpen(false); return; }
    setOpen(true);
    if (!rows) void load();
    if (!user) return;
    const client = browserClient();
    if (!client) return;
    const { data } = await client.from("profiles").select("leaderboard_name").eq("id", user.id).maybeSingle();
    if (!data?.leaderboard_name) setNeedsName(true);
  }

  async function saveName() {
    const trimmed = name.trim().slice(0, 40);
    if (!trimmed) return;
    const client = browserClient();
    if (!client || !user) return;
    setSaving(true);
    setErr("");
    const { error } = await client.from("profiles").update({ leaderboard_name: trimmed }).eq("id", user.id);
    setSaving(false);
    if (error) { setErr("Naam save nahi hua, dobara try karo."); return; }
    setNeedsName(false);
    void load();
  }

  return (
    <div className="mt-4">
      <button type="button" onClick={() => void toggle()} className="rounded-full border border-line bg-surface px-4 py-2 text-sm hover:bg-hover">
        {open ? "Hide leaderboard" : "Leaderboard"}
      </button>
      {open && (
        <div className="mt-3 rounded-2xl border border-line bg-surface p-4">
          {needsName ? (
            <div className="max-w-sm">
              <p className="text-sm">Leaderboard pe dikhane ke liye ek naam chuno (ye sirf yahan dikhega, tumhara sign-in naam nahi).</p>
              <div className="mt-2 flex gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="e.g. Vivek K" className="min-w-0 flex-1 rounded-full border border-line bg-canvas px-3 py-1.5 text-sm" />
                <button type="button" disabled={saving || !name.trim()} onClick={() => void saveName()} className="shrink-0 rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent disabled:opacity-50">Save</button>
              </div>
              {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
            </div>
          ) : loading || !rows ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-muted">Abhi koi leaderboard pe nahi hai — pehle tum bano!</p>
          ) : (
            <ol className="grid gap-1.5 text-sm">
              {rows.map((r, i) => (
                <li key={r.name + i} className="flex items-center justify-between gap-3 rounded-xl px-3 py-1.5 odd:bg-hover/50">
                  <span className="flex min-w-0 items-center gap-2"><span className="w-5 shrink-0 text-right text-muted">{i + 1}.</span><span className="truncate font-medium">{r.name}</span></span>
                  <span className="shrink-0 text-muted">{Number(r.solved)} solved · {Number(r.accuracy)}%</span>
                </li>
              ))}
            </ol>
          )}
          {!user && <p className="mt-2 text-sm text-muted">Apna naam jodne ke liye sign in karo.</p>}
        </div>
      )}
    </div>
  );
}

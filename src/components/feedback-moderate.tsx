"use client";

import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase";

type Row = { id: string; name: string; body: string; created_at: string };

/** Moderators can edit or delete any site-feedback note. */
export function FeedbackModerate() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [editing, setEditing] = useState<Record<string, string>>({});

  async function reload() {
    const res = await browserClient()?.rpc("moderate_site_feedback_list");
    setRows(Array.isArray(res?.data) ? (res!.data as Row[]) : []);
  }
  useEffect(() => { reload(); }, []);

  async function save(id: string) {
    await browserClient()?.rpc("moderate_edit_site_feedback", { p_id: id, p_body: editing[id] });
    setEditing((e) => { const n = { ...e }; delete n[id]; return n; });
    reload();
  }
  async function remove(id: string) {
    if (!confirm("Delete this feedback?")) return;
    await browserClient()?.rpc("moderate_delete_site_feedback", { p_id: id });
    reload();
  }

  if (rows === null) return <p className="text-sm text-muted">Loading feedback…</p>;
  if (!rows.length) return <p className="text-sm text-muted">No feedback yet.</p>;

  return (
    <section className="mt-8">
      <h2 className="text-xl">Site feedback</h2>
      <ul className="mt-3 space-y-2">
        {rows.map((row) => (
          <li key={row.id} className="rounded-xl border border-line p-3">
            <p className="text-xs text-muted">{row.name} · {new Date(row.created_at).toLocaleDateString()}</p>
            {editing[row.id] !== undefined ? (
              <div className="mt-2 space-y-2">
                <textarea
                  value={editing[row.id]}
                  onChange={(e) => setEditing((s) => ({ ...s, [row.id]: e.target.value }))}
                  maxLength={300}
                  rows={2}
                  className="w-full rounded-lg border border-line bg-base px-2 py-1 text-sm"
                />
                <div className="flex gap-2">
                  <button type="button" onClick={() => save(row.id)} className="rounded-full bg-accent px-3 py-1 text-xs" style={{ color: "var(--on-accent)" }}>Save</button>
                  <button type="button" onClick={() => setEditing((e) => { const n = { ...e }; delete n[row.id]; return n; })} className="rounded-full border border-line px-3 py-1 text-xs">Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-1 text-sm text-ink">{row.body}</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => setEditing((e) => ({ ...e, [row.id]: row.body }))} className="rounded-full border border-line px-3 py-1 text-xs hover:bg-hover">Edit</button>
                  <button type="button" onClick={() => remove(row.id)} className="rounded-full border border-line px-3 py-1 text-xs text-red-500 hover:bg-hover">Delete</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useCompanion } from "./companion-provider";
import { PageHeading } from "./page-heading";
import { pyqAsset } from "@/lib/pyq/assets";

type DirectoryRow = {
  id: string;
  name: string | null;
  email: string | null;
  role: "student" | "moderator" | "admin";
  is_iitm: boolean;
  created_at: string;
  enrollment_count: number;
};
type AiUsageRow = { user_id: string; name: string | null; email: string | null; day: string; hits: number };
type Suggestion = { id: string; kind: string; status: string; course_code: string; created_at: string };
type Finding = { id: string; location: string; label: string; checked_at: string; reviewed: boolean };
type CatalogPaper = { code: string; parseStatus: string };

const field = "min-w-0 max-w-full rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-sm";
const button = "rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-hover disabled:opacity-50";

function fmtDate(iso: string) {
  try { return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }
  catch { return iso; }
}

export function AdminPanel() {
  const { enabled, user, profile, signIn, ready, client } = useCompanion();
  const isAdmin = profile?.id === user?.id && profile?.role === "admin";

  const [directory, setDirectory] = useState<DirectoryRow[] | null>(null);
  const [aiUsage, setAiUsage] = useState<AiUsageRow[] | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const [catalog, setCatalog] = useState<CatalogPaper[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [working, setWorking] = useState<string | null>(null);

  useEffect(() => {
    if (!client || !isAdmin) return;
    let live = true;
    async function load() {
      const [dir, ai, sugg, find] = await Promise.all([
        client!.rpc("admin_user_directory"),
        client!.rpc("admin_ai_usage_summary"),
        client!.from("suggestions").select("id, kind, status, course_code, created_at").eq("status", "pending").order("created_at").limit(200),
        client!.from("link_check_findings").select("id, location, label, checked_at, reviewed").eq("active", true).eq("reviewed", false).order("checked_at", { ascending: false }).limit(200),
      ]);
      if (!live) return;
      if (dir.error) setError(dir.error.message);
      else setDirectory((dir.data as DirectoryRow[]) || []);
      if (!ai.error) setAiUsage((ai.data as AiUsageRow[]) || []);
      if (!sugg.error) setSuggestions((sugg.data as Suggestion[]) || []);
      if (!find.error) setFindings((find.data as Finding[]) || []);
    }
    void load();
    return () => { live = false; };
  }, [client, isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    let live = true;
    fetch(`${pyqAsset("catalog.json")}?v=${Date.now()}`)
      .then((res) => res.json())
      .then((data) => { if (live) setCatalog(Array.isArray(data.papers) ? data.papers : []); })
      .catch(() => { if (live) setCatalog([]); });
    return () => { live = false; };
  }, [isAdmin]);

  const filteredDirectory = useMemo(() => {
    if (!directory) return [];
    const q = search.trim().toLowerCase();
    if (!q) return directory;
    return directory.filter((row) => (row.name || "").toLowerCase().includes(q) || (row.email || "").toLowerCase().includes(q));
  }, [directory, search]);

  const pyqCoverage = useMemo(() => {
    if (!catalog) return [];
    const byCode = new Map<string, { ok: number; needsReview: number; listed: number }>();
    for (const paper of catalog) {
      const row = byCode.get(paper.code) || { ok: 0, needsReview: 0, listed: 0 };
      if (paper.parseStatus === "ok") row.ok += 1;
      else if (paper.parseStatus === "needs_review") row.needsReview += 1;
      else row.listed += 1;
      byCode.set(paper.code, row);
    }
    return [...byCode.entries()]
      .map(([code, row]) => ({ code, ...row, total: row.ok + row.needsReview + row.listed }))
      .sort((a, b) => (b.needsReview + b.listed) / b.total - (a.needsReview + a.listed) / a.total);
  }, [catalog]);

  const aiUsageByUser = useMemo(() => {
    if (!aiUsage) return [];
    const today = new Date().toISOString().slice(0, 10);
    const byUser = new Map<string, { name: string | null; email: string | null; today: number; total: number }>();
    for (const row of aiUsage) {
      const entry = byUser.get(row.user_id) || { name: row.name, email: row.email, today: 0, total: 0 };
      entry.total += row.hits;
      if (row.day === today) entry.today += row.hits;
      byUser.set(row.user_id, entry);
    }
    return [...byUser.values()].sort((a, b) => b.total - a.total);
  }, [aiUsage]);

  async function setRole(id: string, role: "student" | "moderator" | "admin") {
    if (!client) return;
    setWorking(id);
    const { error: updateError } = await client.from("profiles").update({ role }).eq("id", id);
    setWorking(null);
    if (updateError) { setError(updateError.message); return; }
    setDirectory((rows) => rows && rows.map((row) => (row.id === id ? { ...row, role } : row)));
  }

  if (!ready) return <p className="text-sm text-muted">Loading…</p>;
  if (!enabled) return <p>No server is configured for this copy of the site.</p>;
  if (!user) return (
    <div>
      <PageHeading title="Admin" />
      <div className="panel mt-6 max-w-xl p-5">
        <p className="text-sm text-muted">Sign in with the admin account to view this page.</p>
        <button type="button" className="mt-4 rounded-full bg-accent px-5 py-2 text-sm text-on-accent" onClick={signIn}>Sign in</button>
      </div>
    </div>
  );
  if (!profile) return <p className="text-sm text-muted">Loading…</p>;
  if (!isAdmin) return <p>Your account does not have admin access.</p>;

  return (
    <div>
      <PageHeading title="Admin" description="Signed-in users, and a few operational dashboards. Admin only." />
      {error && <p className="mt-2 text-sm text-muted" role="status">{error}</p>}

      <section className="mt-6" aria-labelledby="admin-users">
        <h2 id="admin-users" className="font-sans text-lg font-semibold text-heading">
          Users {directory && <span className="font-normal text-muted">({directory.length})</span>}
        </h2>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" aria-label="Search users" className={`${field} mt-2 w-full max-w-sm`} />
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-1.5 pr-3 font-medium">Name</th>
                <th className="py-1.5 pr-3 font-medium">Email</th>
                <th className="py-1.5 pr-3 font-medium">Role</th>
                <th className="py-1.5 pr-3 font-medium">IITM</th>
                <th className="py-1.5 pr-3 font-medium">Courses</th>
                <th className="py-1.5 pr-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {filteredDirectory.map((row) => (
                <tr key={row.id} className="border-b border-line">
                  <td className="py-1.5 pr-3">{row.name || "—"}</td>
                  <td className="py-1.5 pr-3 [overflow-wrap:anywhere]">{row.email || "—"}</td>
                  <td className="py-1.5 pr-3">
                    <select value={row.role} disabled={working === row.id || row.id === user.id}
                      onChange={(e) => setRole(row.id, e.target.value as DirectoryRow["role"])} className={field}>
                      <option value="student">student</option>
                      <option value="moderator">moderator</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-1.5 pr-3">{row.is_iitm ? "Yes" : "—"}</td>
                  <td className="py-1.5 pr-3">{row.enrollment_count}</td>
                  <td className="py-1.5 pr-3 whitespace-nowrap">{fmtDate(row.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {directory && !filteredDirectory.length && <p className="mt-2 text-sm text-muted">No users match.</p>}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="admin-mod">
        <h2 id="admin-mod" className="font-sans text-lg font-semibold text-heading">Moderation backlog</h2>
        <p className="mt-1 text-sm text-muted">
          {suggestions ? `${suggestions.length} pending student report${suggestions.length === 1 ? "" : "s"}` : "Loading…"}
          {findings ? `, ${findings.length} unreviewed automated link finding${findings.length === 1 ? "" : "s"}.` : ""}
        </p>
        {suggestions && suggestions[0] && (
          <p className="mt-1 text-xs text-muted">Oldest pending: {fmtDate(suggestions[0].created_at)} · {suggestions[0].course_code} · {suggestions[0].kind}</p>
        )}
        <a href="/moderate/" className="mt-2 inline-block text-sm text-accent hover:underline">Open the moderation queue</a>
      </section>

      <section className="mt-8" aria-labelledby="admin-ai">
        <h2 id="admin-ai" className="font-sans text-lg font-semibold text-heading">Ask AI tutor usage (last 30 days)</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-1.5 pr-3 font-medium">Name</th>
                <th className="py-1.5 pr-3 font-medium">Email</th>
                <th className="py-1.5 pr-3 font-medium">Today</th>
                <th className="py-1.5 pr-3 font-medium">30-day total</th>
              </tr>
            </thead>
            <tbody>
              {aiUsageByUser.map((row) => (
                <tr key={row.email || row.name} className="border-b border-line">
                  <td className="py-1.5 pr-3">{row.name || "—"}</td>
                  <td className="py-1.5 pr-3 [overflow-wrap:anywhere]">{row.email || "—"}</td>
                  <td className="py-1.5 pr-3">{row.today}</td>
                  <td className="py-1.5 pr-3">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {aiUsage && !aiUsageByUser.length && <p className="mt-2 text-sm text-muted">No usage in the last 30 days.</p>}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="admin-pyq">
        <h2 id="admin-pyq" className="font-sans text-lg font-semibold text-heading">PYQ coverage by course</h2>
        <p className="mt-1 text-sm text-muted">Courses with the most unkeyed papers first.</p>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-1.5 pr-3 font-medium">Course</th>
                <th className="py-1.5 pr-3 font-medium">Ready</th>
                <th className="py-1.5 pr-3 font-medium">Needs review</th>
                <th className="py-1.5 pr-3 font-medium">Not parsed</th>
                <th className="py-1.5 pr-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {pyqCoverage.slice(0, 30).map((row) => (
                <tr key={row.code} className="border-b border-line">
                  <td className="py-1.5 pr-3">{row.code}</td>
                  <td className="py-1.5 pr-3">{row.ok}</td>
                  <td className="py-1.5 pr-3">{row.needsReview}</td>
                  <td className="py-1.5 pr-3">{row.listed}</td>
                  <td className="py-1.5 pr-3">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

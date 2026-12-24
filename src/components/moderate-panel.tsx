"use client";

import { useEffect, useState } from "react";
import { useCompanion } from "./companion-provider";
import { config } from "@/lib/config";
import { PageHeading } from "./page-heading";

type Suggestion = {
  id: string;
  course_code: string;
  kind: string;
  status: string;
  payload: { label?: string; url?: string; desc?: string; group?: string };
  created_at: string;
  pr_url?: string | null;
  profiles?: { display_name?: string; is_iitm?: boolean } | null;
};
type LinkVerdict = "confirmed_broken" | "working";
type ReviewAction = "approve" | "reject" | "resolve" | "reopen" | "mark_reviewed" | LinkVerdict;
type Finding = {
  id: string;
  location: string;
  label: string;
  url: string;
  detail: string;
  checked_at: string;
  reviewed: boolean;
  verdict?: LinkVerdict | null;
};
type QueueItem =
  | { source: "student"; date: string; row: Suggestion }
  | { source: "automated"; date: string; row: Finding };

const field = "min-w-0 max-w-full border border-line bg-canvas px-2 py-1 text-sm";
const button = "rounded-lg border border-line px-2 py-1 hover:bg-hover disabled:opacity-50";
const isWebLink = (url?: string) => Boolean(url && /^https?:\/\//i.test(url));
const isVerdict = (status: string): status is LinkVerdict => status === "confirmed_broken" || status === "working";
const verdictLabels = { confirmed_broken: "Confirmed broken", working: "Link works" };

export function ModeratePanel({ courseNames }: { courseNames: Record<string, string> }) {
  const { enabled, user, profile, signIn, ready, client } = useCompanion();
  const canModerate = profile?.id === user?.id && (profile?.role === "moderator" || profile?.role === "admin");
  const [results, setResults] = useState<{
    owner: string; rows: QueueItem[]; error: string; loading: boolean; hasVerdicts: boolean;
  } | null>(null);
  const [status, setStatus] = useState("pending");
  const [source, setSource] = useState("all");
  const [course, setCourse] = useState("");
  const [note, setNote] = useState("");
  const [version, setVersion] = useState(0);
  const [working, setWorking] = useState<string | null>(null);
  const current = results?.owner === user?.id ? results : null;
  const rows = current?.rows ?? [];

  useEffect(() => {
    if (!client || !user || !canModerate) return;
    let cancelled = false;
    const owner = user.id;
    setResults((previous) => ({
      owner, rows: previous?.owner === owner ? previous.rows : [], error: "", loading: true,
      hasVerdicts: previous?.owner === owner && previous.hasVerdicts,
    }));
    const courseCode = course.trim().toUpperCase();
    const student = client.from("suggestions").select("*, profiles!suggestions_user_id_fkey(display_name, is_iitm)")
      .order("created_at", { ascending: false }).limit(100);
    if (status) student.eq("status", status);
    if (courseCode) student.eq("course_code", courseCode);
    async function readAutomated() {
      function query(hasVerdicts: boolean) {
        const fields = "id, location, label, url, detail, checked_at, reviewed";
        const fieldsWithVerdict = `${fields}, verdict` as const;
        const checks = client!.from("link_check_findings").select(hasVerdicts ? fieldsWithVerdict : fields)
          .eq("active", true).order("checked_at", { ascending: false }).order("id").limit(100);
        if (status === "pending") {
          if (hasVerdicts) checks.is("verdict", null);
          else checks.eq("reviewed", false);
        }
        if (status === "reviewed") checks.eq("reviewed", true);
        if (hasVerdicts && isVerdict(status)) checks.eq("verdict", status);
        if (courseCode) checks.eq("location", courseCode === "IMPORTANT LINKS" ? "Important links" : courseCode);
        return checks.overrideTypes<Finding[], { merge: false }>();
      }

      const result = await query(true);
      if (result.error && ["42703", "PGRST204"].includes(result.error.code)) {
        const fallback = isVerdict(status) ? null : await query(false);
        return { data: fallback?.data, error: fallback?.error, hasVerdicts: false };
      }
      return { data: result.data, error: result.error, hasVerdicts: !result.error };
    }

    void Promise.all([
      source !== "automated" && status !== "reviewed" && !isVerdict(status) ? student : null,
      source !== "student" && (["", "pending", "reviewed"].includes(status) || isVerdict(status)) ? readAutomated() : null,
    ]).then(([studentResult, automatedResult]) => {
      if (cancelled) return;
      const next: QueueItem[] = [
        ...((studentResult?.data ?? []) as Suggestion[]).map((row): QueueItem => ({ source: "student", date: row.created_at, row })),
        ...(automatedResult?.data ?? []).map((row): QueueItem => ({ source: "automated", date: row.checked_at, row })),
      ];
      const failure = automatedResult?.error;
      const automatedError = failure && ["42P01", "PGRST205"].includes(failure.code)
        ? "Automated checks aren’t connected yet."
        : failure?.message ?? (automatedResult?.hasVerdicts === false ? "Apply migration 0015 to record link verdicts." : "");
      setResults({
        owner,
        rows: next.sort((a, b) => b.date.localeCompare(a.date)),
        error: [studentResult?.error?.message, automatedError].filter(Boolean).join(" "),
        loading: false,
        hasVerdicts: automatedResult?.hasVerdicts ?? false,
      });
    });
    return () => { cancelled = true; };
  }, [canModerate, client, user, course, source, status, version]);

  async function review(item: QueueItem, action: ReviewAction) {
    if (!client || !user || !canModerate) return;
    setWorking(item.row.id);
    setNote("");
    try {
      if (item.source === "automated") {
        const verdict = isVerdict(action) ? action : null;
        const updates = current?.hasVerdicts ? { reviewed: action !== "reopen", verdict } : { reviewed: action !== "reopen" };
        const finding = client.from("link_check_findings").update(updates)
          .eq("id", item.row.id).eq("active", true).eq("reviewed", item.row.reviewed);
        if (current?.hasVerdicts) {
          if (item.row.verdict) finding.eq("verdict", item.row.verdict);
          else finding.is("verdict", null);
        }
        const { data, error } = await finding.select("id").maybeSingle();
        if (error) throw new Error(error.message);
        if (!data) setNote("This finding changed. The queue has been refreshed.");
        else if (verdict) setNote("Link verdict saved.");
        else setNote(action === "reopen" ? "Finding reopened." : "Finding marked reviewed.");
      } else if (action === "resolve") {
        const { data, error } = await client.rpc("resolve_broken_link", { p_id: item.row.id });
        if (error) throw new Error(error.message);
        setNote(data ? "Link report resolved." : "This report is no longer open.");
      } else if (action === "reject") {
        const { error } = await client.from("suggestions").update({ status: "rejected", reviewer_id: user.id })
          .eq("id", item.row.id).eq("status", "pending");
        if (error) throw new Error(error.message);
        setNote("Report rejected.");
      } else {
        const { data: { session } } = await client.auth.getSession();
        if (!session) throw new Error("Sign in again to approve this report.");
        const response = await fetch(config.supabaseUrl + "/functions/v1/approve-suggestion", {
          method: "POST",
          headers: { apikey: config.supabaseAnonKey, Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" },
          body: JSON.stringify({ id: item.row.id }),
        });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || response.statusText);
        setNote("Report approved.");
      }
      setVersion((previous) => previous + 1);
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Could not update the queue.");
    } finally { setWorking(null); }
  }

  if (!ready) return <p className="text-sm text-muted">Loading…</p>;
  if (!enabled) return <p>No server is configured for this copy of the site.</p>;
  if (!user) return (
    <div>
      <PageHeading title="Moderation" />
      <div className="panel mt-6 max-w-xl p-5">
        <p className="text-sm text-muted">Sign in with a moderator account to review suggestions.</p>
        <button type="button" className="mt-4 rounded-full bg-accent px-5 py-2 text-sm text-on-accent" onClick={signIn}>Sign in</button>
      </div>
    </div>
  );
  if (!profile) return <p className="text-sm text-muted">Loading…</p>;
  if (!canModerate) return <p>Your account is not a moderator.</p>;

  return (
    <div>
      <PageHeading title="Moderation" actions={<div className="flex flex-wrap gap-2">
        <select aria-label="Source" value={source} onChange={(e) => setSource(e.target.value)} className={field}>
          <option value="all">All sources</option><option value="student">Student reports</option><option value="automated">Automated checks</option>
        </select>
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={field}>
          <option value="">Any status</option>
          <option value="pending">Needs review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="merged">Merged or resolved</option>
          <option value="reviewed">Reviewed by moderator</option>
          <option value="confirmed_broken">Confirmed broken</option>
          <option value="working">Working links</option>
        </select>
        <input value={course} onChange={(e) => setCourse(e.target.value)} placeholder="Course code or Important links" aria-label="Filter by course code or Important links" className={field} />
      </div>} />
      {current?.error && <p className="mt-2 text-sm text-muted" role="status">{current.error}</p>}
      {note && <p className="mt-2 text-sm text-muted" role="status">{note}</p>}
      <ul className="mt-4 divide-y divide-line border-y border-line" aria-label="Review queue" aria-busy={current?.loading}>
        {rows.map((item) => {
          const location = item.source === "automated" ? item.row.location : item.row.course_code;
          const name = courseNames[location];
          if (item.source === "automated") {
            const row = item.row;
            return (
              <li key={"automated:" + row.id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium">{row.label}</p>
                  <p className="text-xs text-muted">{location}{name && " · " + name} · Automated check · {new Date(row.checked_at).toLocaleDateString()}</p>
                  <p className="mt-1 text-muted">{row.detail}{row.verdict ? " · " + verdictLabels[row.verdict] : row.reviewed && " · Reviewed without a verdict"}</p>
                  {isWebLink(row.url) && <a href={row.url} className="break-all text-accent" target="_blank" rel="noreferrer">{row.url}</a>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {current?.hasVerdicts && (
                    <>
                      <button type="button" className={button} disabled={Boolean(working) || row.verdict === "confirmed_broken"} onClick={() => void review(item, "confirmed_broken")}>Confirm broken</button>
                      <button type="button" className={button} disabled={Boolean(working) || row.verdict === "working"} onClick={() => void review(item, "working")}>Link works</button>
                    </>
                  )}
                  {row.reviewed && <button type="button" className={button} disabled={Boolean(working)} onClick={() => void review(item, "reopen")}>Reopen</button>}
                  {!current?.hasVerdicts && !row.reviewed && <button type="button" className={button} disabled={Boolean(working)} onClick={() => void review(item, "mark_reviewed")}>Mark reviewed</button>}
                </div>
              </li>
            );
          }
          const row = item.row;
          return (
            <li key={"student:" + row.id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium">{row.payload.label || row.kind.replaceAll("_", " ")}{row.payload.group && " · " + row.payload.group}</p>
                <p className="text-xs text-muted">{location}{name && " · " + name} · Student report · {row.status}</p>
                <p className="mt-1 text-muted">{row.profiles?.display_name || "someone"}{row.profiles?.is_iitm ? " · IITM verified" : ""} · {new Date(row.created_at).toLocaleDateString()}</p>
                {isWebLink(row.payload.url) && <a href={row.payload.url} className="break-all text-accent" target="_blank" rel="noreferrer">{row.payload.url}</a>}
                {row.payload.desc && <p className="text-muted">{row.payload.desc}</p>}
                {isWebLink(row.pr_url ?? undefined) && <a href={row.pr_url ?? undefined} className="ml-2 text-accent" target="_blank" rel="noreferrer">Open GitHub item</a>}
              </div>
              {row.kind === "broken_link" && row.status === "approved" && (
                <button type="button" className={button} disabled={Boolean(working)} onClick={() => void review(item, "resolve")}>Mark resolved</button>
              )}
              {row.status === "pending" && (
                <div className="flex gap-2">
                  <button type="button" className={button} disabled={Boolean(working)} onClick={() => void review(item, "approve")}>Approve</button>
                  <button type="button" className={button} disabled={Boolean(working)} onClick={() => void review(item, "reject")}>Reject</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {current?.loading ? <p className="mt-3 text-sm text-muted">Loading the queue…</p>
        : current && rows.length === 0 && !current.error && <p className="mt-3 text-sm text-muted">Nothing in this queue.</p>}
    </div>
  );
}

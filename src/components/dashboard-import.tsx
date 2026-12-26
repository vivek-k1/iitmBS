"use client";

import { useEffect, useRef, useState } from "react";
import { parseDashboard, type DashboardImport as Found } from "@/lib/dashboard-import";
import { EMPTY_PLAN } from "@/lib/planner";
import type { PlannerBackupRules } from "@/lib/planner-backup";
import { useCompanion } from "./companion-provider";

const button = "rounded-xl border border-line px-3 py-1.5 text-sm hover:bg-hover disabled:opacity-50";
// Runs on the IITM dashboard page in the student's own browser, and copies the text of the page.
const BOOKMARKLET = "javascript:(function(){var t=(document.querySelector('main')||document.body).innerText;navigator.clipboard.writeText(t).then(function(){alert('Copied. Now paste it in IITMBS.')},function(){alert('Could not copy. Use Select all and Copy instead.')})})();";

export function DashboardImport({ rules }: { rules: PlannerBackupRules }) {
  const { degreePlanReady, getDegreePlan, setDegreePlan, enrollments, setEnrollments } = useCompanion();
  const [text, setText] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const mark = useRef<HTMLAnchorElement>(null);
  useEffect(() => { mark.current?.setAttribute("href", BOOKMARKLET); }, []);

  function read() {
    const result = parseDashboard(text, rules.titles || {}, rules.grades);
    const total = Object.keys(result.graded).length + result.current.length;
    setFound(total ? result : null);
    setMessage(total ? "" : "No courses found. Paste the text of the My Courses page of the IITM dashboard.");
  }

  async function save() {
    if (!found) return;
    setBusy(true);
    try {
      const plan = (await getDegreePlan()) || EMPTY_PLAN;
      const placed = new Set(Object.values(plan.terms).flatMap((row) => Object.keys(row || {})));
      const grades = { ...plan.grades };
      Object.entries(found.graded).forEach(([code, grade]) => { if (!placed.has(code)) grades[code] = grade; });
      await setDegreePlan({ ...plan, grades });
      if (found.current.length) setEnrollments([...new Set([...enrollments, ...found.current])]);
      setMessage("Added to your planner. Open the planner to place the courses into terms.");
      setFound(null);
      setText("");
    } catch { setMessage("This could not be saved. Try again."); }
    finally { setBusy(false); }
  }

  const name = (code: string) => rules.titles?.[code] || code;
  return (
    <section className="panel mt-4 max-w-2xl p-4" aria-labelledby="dash-import-title">
      <h2 id="dash-import-title" className="text-xl">Import from IITM dashboard</h2>
      <p className="mt-1 text-xs text-muted">
        Sign in to the IITM dashboard, open My Courses, then press Select all and Copy and paste here. Everything is read in this browser, nothing is sent to us until you press Add.
      </p>
      <p className="mt-1 text-xs text-muted">
        One click instead: drag <a ref={mark} className="underline" onClick={(event) => event.preventDefault()}>Copy IITM courses</a> to your bookmarks bar, and press it while you are on the dashboard.
      </p>
      <textarea value={text} onChange={(event) => { setText(event.target.value); setFound(null); }} rows={5} aria-label="Dashboard text"
        className="mt-2 w-full rounded-xl border border-line bg-transparent p-2 text-sm" placeholder="Paste the dashboard text here" />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={button} disabled={!text.trim() || !degreePlanReady} onClick={read}>Check</button>
        {found && <button type="button" className={button} disabled={busy} onClick={save}>Add to my planner</button>}
      </div>
      {found && (
        <div className="mt-3 text-sm" role="status">
          <p>{Object.keys(found.graded).length} graded courses, {found.current.length} current.{found.waiting.length ? ` ${found.waiting.length} without a grade yet are skipped.` : ""}</p>
          <ul className="mt-1 columns-1 text-xs text-muted sm:columns-2">
            {Object.entries(found.graded).map(([code, grade]) => <li key={code}>{name(code)}: {grade}</li>)}
            {found.current.map((code) => <li key={code}>{name(code)}: current</li>)}
          </ul>
          {found.unmatched.length > 0 && <p className="mt-1 text-xs text-muted">Not recognised: {found.unmatched.join(", ")}</p>}
        </div>
      )}
      {message && <p className="mt-2 text-sm text-muted" role="status">{message}</p>}
    </section>
  );
}

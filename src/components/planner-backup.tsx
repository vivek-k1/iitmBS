"use client";

import { useRef, useState } from "react";
import { PLANNER_BACKUP_MAX, readPlannerBackup, writePlannerBackup, type PlannerBackupRules } from "@/lib/planner-backup";
import { useCompanion } from "./companion-provider";
import { DashboardImport } from "./dashboard-import";

const button = "rounded-xl border border-line px-3 py-1.5 text-sm hover:bg-hover disabled:opacity-50";

export function PlannerBackup({ rules }: { rules: PlannerBackupRules }) {
  const { degreePlanReady, getDegreePlan, setDegreePlan } = useCompanion();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function exportPlan() {
    setBusy(true);
    setMessage("");
    try {
      const plan = await getDegreePlan();
      if (!plan) { setMessage("There’s no saved planner data to export yet."); return; }
      const url = URL.createObjectURL(new Blob([writePlannerBackup(plan)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "companion-planner.json";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("Planner backup downloaded.");
    } catch { setMessage("The planner backup could not be downloaded."); }
    finally { setBusy(false); }
  }

  async function importPlan(file: File) {
    setBusy(true);
    setMessage("");
    try {
      if (file.size > PLANNER_BACKUP_MAX) throw new Error("Choose a Planner backup smaller than 128 KB.");
      const plan = readPlannerBackup(await file.text(), rules);
      if (!window.confirm("Replace your current planner with this backup? This replaces your grades, terms, track, and transferred credits.")) return;
      await setDegreePlan(plan);
      setMessage("Planner backup imported.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The planner backup could not be imported.");
    } finally { setBusy(false); }
  }

  return (
    <>
    <section className="panel max-w-2xl p-4" aria-labelledby="planner-backup-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="planner-backup-title" className="text-xl">Planner backup</h2>
          <p className="mt-1 text-xs text-muted">Save or restore your grades, terms, and credits.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} disabled={busy || !degreePlanReady} onClick={exportPlan}>Export planner</button>
          <button type="button" className={button} disabled={busy || !degreePlanReady} onClick={() => fileInput.current?.click()}>Import planner</button>
          <input ref={fileInput} hidden type="file" accept=".json,application/json" aria-label="Planner backup file"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void importPlan(file);
            }} />
        </div>
      </div>
      {message && <p className="mt-2 text-sm text-muted" role="status">{message}</p>}
    </section>
    <DashboardImport rules={rules} />
    </>
  );
}

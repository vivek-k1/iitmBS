"use client";

import Link from "next/link";
import { useState } from "react";
import { useCompanion } from "./companion-provider";
import { browserClient } from "@/lib/supabase";
import type { PlannerBackupRules } from "@/lib/planner-backup";
import { PlannerBackup } from "./planner-backup";
import { PageHeading } from "./page-heading";

export function AccountPanel({ backupRules }: { backupRules: PlannerBackupRules }) {
  const { enabled, user, profile, signIn, signOut, ready } = useCompanion();
  const [exportMsg, setExportMsg] = useState("");
  if (!ready) return <p className="text-sm text-muted">Loading account…</p>;
  if (!enabled || !user) {
    return (
      <div>
        <PageHeading title="Your account" />
        {enabled ? (
          <div className="panel mt-4 max-w-2xl p-4">
            <p className="text-sm text-muted">Sign in with Google to sync watched lectures, your term, and saved marks.</p>
            <button type="button" onClick={signIn} className="mt-3 rounded-full bg-accent px-5 py-2 text-sm text-on-accent">Sign in with Google</button>
          </div>
        ) : <p className="mt-2 text-sm text-muted">No server is configured. Progress stays in this browser.</p>}
        <div className="mt-4"><PlannerBackup rules={backupRules} /></div>
      </div>
    );
  }
  const name = profile?.display_name || user.user_metadata?.full_name || user.email;
  return (
    <div className="space-y-4">
      <PageHeading title="Your account" description={<span className="[overflow-wrap:anywhere]">{name}, {user.email}</span>} />
      {profile?.is_iitm && <p className="text-sm text-good">IITM verified</p>}
      {(profile?.role === "moderator" || profile?.role === "admin") && <Link href="/moderate" className="text-sm text-accent">Moderation queue</Link>}
      {profile?.role === "admin" && <Link href="/admin" className="block text-sm text-accent">Admin</Link>}
      <PlannerBackup rules={backupRules} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="border border-line px-3 py-1.5 text-sm" onClick={async () => {
          const client = browserClient();
          if (!client) return;
          setExportMsg("");
          if (typeof navigator !== "undefined" && !navigator.onLine) {
            setExportMsg("You're offline. Connect to the internet to download your data.");
            return;
          }
          const [profileRow, enrollments, progress, scores, suggestions, plan, pyq] = await Promise.all([
            client.from("profiles").select("*").eq("id", user.id),
            client.from("enrollments").select("*"),
            client.from("lecture_progress").select("*"),
            client.from("scores").select("*"),
            client.from("suggestions").select("*").eq("user_id", user.id),
            client.from("degree_plans").select("*").maybeSingle(),
            client.from("pyq_progress").select("*").maybeSingle(),
          ]);
          if ([profileRow, enrollments, progress, scores, suggestions, plan, pyq].some((res) => res.error)) {
            setExportMsg("Your data could not be loaded, so nothing was downloaded. Try again in a moment.");
            return;
          }
          const blob = new Blob([JSON.stringify({
            exported_at: new Date().toISOString(),
            profile: profileRow.data, enrollments: enrollments.data, lecture_progress: progress.data,
            scores: scores.data, suggestions: suggestions.data, degree_plan: plan.data, pyq_progress: pyq.data,
          }, null, 2)], { type: "application/json" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "companion-data.json";
          a.click();
          URL.revokeObjectURL(a.href);
        }}>Download my data</button>
        <button type="button" className="border border-line px-3 py-1.5 text-sm" onClick={signOut}>Sign out</button>
        <button type="button" className="border border-line px-3 py-1.5 text-sm text-amber-500" onClick={async () => {
          if (!window.confirm("Delete your account and all synced data? This cannot be undone.")) return;
          const client = browserClient();
          const { error } = await client!.rpc("delete_my_account");
          if (error) { window.alert(error.message); return; }
          try {
            Object.keys(localStorage).forEach((key) => { if (key.startsWith("companion-synced-")) localStorage.removeItem(key); });
          } catch { /* ignore */ }
          await client!.auth.signOut();
          window.location.href = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/`;
        }}>Delete my account</button>
      </div>
      {exportMsg && <p role="alert" className="text-sm text-amber-500">{exportMsg}</p>}
    </div>
  );
}

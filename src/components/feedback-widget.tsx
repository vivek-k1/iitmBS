"use client";

import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { browserClient } from "@/lib/supabase";
import { useCompanion } from "./companion-provider";

/** Floating "Feedback" button, open on every page. Signed-in users can leave
 * one short note; it re-submits (edits) on a second send. */
export function FeedbackWidget() {
  const { user } = useCompanion();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send() {
    setStatus("sending");
    setError("");
    const { error: err } = await (browserClient()?.rpc("submit_site_feedback", { p_name: name, p_body: body }) ?? Promise.resolve({ error: null }));
    if (err) { setStatus("error"); setError(err.message); return; }
    setStatus("sent");
    setBody("");
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {open && (
        <div className="mb-3 w-[min(90vw,22rem)] rounded-2xl border border-line bg-surface p-4 shadow-[0_28px_60px_-28px_var(--shadow)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-medium text-heading">Share feedback</h2>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="rounded-full p-1 text-muted hover:bg-hover hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
          {!user ? (
            <p className="mt-2 text-sm text-muted">Sign in to leave a note for other students.</p>
          ) : status === "sent" ? (
            <p className="mt-2 text-sm text-muted">Thanks! Your note may show up on the home page.</p>
          ) : (
            <div className="mt-3 space-y-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                maxLength={60}
                className="w-full rounded-lg border border-line bg-base px-3 py-2 text-sm outline-none focus:border-accent/50"
              />
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="What do you think of the site?"
                maxLength={300}
                rows={3}
                className="w-full resize-none rounded-lg border border-line bg-base px-3 py-2 text-sm outline-none focus:border-accent/50"
              />
              {status === "error" && <p className="text-xs text-red-500">{error}</p>}
              <button
                type="button"
                disabled={status === "sending" || !body.trim()}
                onClick={send}
                className="w-full rounded-full bg-accent px-4 py-2 text-sm font-medium disabled:opacity-50"
                style={{ color: "var(--on-accent)" }}
              >
                {status === "sending" ? "Sending…" : "Send"}
              </button>
            </div>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Give feedback"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-accent shadow-[0_12px_30px_-10px_var(--shadow)] transition hover:-translate-y-0.5"
        style={{ color: "var(--on-accent)" }}
      >
        <MessageCircle className="h-5 w-5" />
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import { browserClient } from "@/lib/supabase";
import { useCompanion } from "./companion-provider";

type Props = {
  course: { code: string; title: string; program: string };
  lecture?: string;
};

export async function readInvokeError(invokeError: unknown) {
  const fallback = invokeError instanceof Error ? invokeError.message : "Request failed";
  const context = invokeError && typeof invokeError === "object" && "context" in invokeError
    ? (invokeError as { context?: Response }).context
    : undefined;
  if (context && typeof context.json === "function") {
    try {
      const body = await context.json() as { error?: string };
      if (body?.error) return body.error;
    } catch { /* use fallback */ }
  }
  if (fallback.includes("FunctionsFetchError") || fallback.includes("Failed to send")) {
    return "Could not reach the AI helper. Try again shortly.";
  }
  return fallback;
}

export function AiExplain({ course, lecture }: Props) {
  const { user, signIn, enabled, ready } = useCompanion();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setAnswer("");
    const text = question.trim();
    if (!text) {
      setError("Type a short question first.");
      return;
    }
    if (!user) {
      setError("Sign in to use Ask AI.");
      return;
    }
    const client = browserClient();
    if (!client) {
      setError("Sign-in is not available on this copy of the site.");
      return;
    }
    setBusy(true);
    try {
      const { data, error: invokeError } = await client.functions.invoke("ai-explain", {
        body: {
          question: text.slice(0, 500),
          course: { code: course.code, title: course.title, program: course.program },
          lecture: lecture || undefined,
        },
      });
      if (invokeError) {
        setError(await readInvokeError(invokeError));
        return;
      }
      const body = data as { answer?: string; error?: string; remaining?: number | null } | null;
      if (body?.error) {
        setError(body.error);
        return;
      }
      if (!body?.answer) {
        setError("No answer came back. Try again in a moment.");
        return;
      }
      setAnswer(body.answer);
      if (typeof body.remaining === "number") setRemaining(body.remaining);
    } catch (err) {
      setError(await readInvokeError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg">Ask AI</h2>
        <p className="text-xs text-muted">Short explanations for {course.code}</p>
      </div>
      <p className="mt-1 text-sm text-muted">
        {lecture
          ? `Ask about “${lecture}” or any concept from this course. Answers are unofficial study help, not IITM guidance.`
          : "Ask about a concept from this course. Answers are unofficial study help, not IITM guidance."}
      </p>

      {!user ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <p className="text-sm text-muted">{enabled ? "Sign in with Google to ask. 20 questions a day." : "AI needs sign-in, which is off on this copy."}</p>
          {enabled && ready && (
            <button type="button" onClick={signIn} className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent">
              Sign in
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={ask} className="mt-4 grid gap-3">
          <label className="grid gap-1 text-xs text-muted">
            Your question
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value.slice(0, 500))}
              rows={3}
              maxLength={500}
              placeholder={lecture ? `e.g. Explain the main idea of this lecture in simple words` : `e.g. What is the difference between population and sample in ${course.code}?`}
              className="min-h-[5.5rem] w-full resize-y rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={busy || !question.trim()}
              className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent disabled:opacity-50"
            >
              {busy ? "Thinking…" : "Ask"}
            </button>
            <span className="text-xs text-muted">{question.length}/500</span>
            {remaining != null && <span className="text-xs text-muted">{remaining} left today</span>}
          </div>
        </form>
      )}

      {error && <p className="mt-3 text-sm text-accent">{error}</p>}
      {answer && (
        <div className="mt-4 rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
          {answer}
        </div>
      )}
    </section>
  );
}

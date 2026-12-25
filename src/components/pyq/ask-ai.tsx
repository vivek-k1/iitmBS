"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { browserClient } from "@/lib/supabase";
import type { PyqContentBlock, PyqPaper, PyqQuestion, ResponseValue } from "@/lib/pyq/types";
import { readInvokeError } from "../ai-explain";
import { useCompanion } from "../companion-provider";

const LIMIT = 300;
type Turn = { role: "user" | "assistant"; text: string };

const plain = (html?: string) => String(html || "")
  .replace(/<br\s*\/?>|<\/(p|div|li|tr|pre|h\d)>/g, "\n").replace(/<sup>(.*?)<\/sup>/g, "^($1)").replace(/<sub>(.*?)<\/sub>/g, "_($1)").replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();

/** The question as text; pictures become "[picture 1]" and travel as paths, which the server turns into links. */
function describe(paper: PyqPaper, question: PyqQuestion, response: ResponseValue, revealed: boolean) {
  const images: string[] = [];
  const picture = (src: string) => {
    if (!images.includes(src)) images.push(src);
    return ` [picture ${images.indexOf(src) + 1}] `;
  };
  const blocks = (list: PyqContentBlock[]) => list.map((block) => block.kind === "figure" ? picture(block.src)
    : block.runs.map((run) => typeof run === "string" ? run : picture(run.src)).join("")).join("\n");
  const passage = paper.passages.find((item) => item.id === question.parentId);
  const stem = question.stemContent ? blocks(question.stemContent) : [plain(question.stemHtml), ...question.stemFigures.map(picture)].join("\n");
  const key = question.answer;
  return {
    question: [plain(passage?.html || passage?.stemHtml), stem].filter(Boolean).join("\n\n"),
    options: question.options.map((option) => ({ id: option.id, text: option.content ? blocks(option.content) : `${plain(option.html)}${option.figure ? picture(option.figure) : ""}` })),
    key: key ? key.optionIds?.join(", ") || String(key.value ?? "") : "",
    official: key?.source === "official",
    steps: question.solution.steps.map((step) => plain(step.html)),
    student: question.type === "nat" ? response.nat : response.optionIds.join(", "),
    revealed,
    images,
  };
}

/** Questions to the AI about the question on screen. Uses the same sign-in and daily limit as Ask AI on course pages. */
export default function AskAi({ paper, question, response, revealed, correct, asked = 0, inList = false }: {
  paper: PyqPaper;
  question: PyqQuestion;
  response: ResponseValue;
  revealed: boolean;
  correct?: boolean;
  /** Goes up each time Ask AI is pressed in the tool row of a phone. */
  asked?: number;
  inList?: boolean;
}) {
  const { user, signIn, enabled, ready } = useCompanion();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => { if (asked) setOpen(true); }, [asked]);
  useEffect(() => { if (asked && open) box.current?.scrollIntoView({ block: "nearest" }); }, [asked, open]);
  const answered = question.type === "nat" ? !!response.nat : response.optionIds.length > 0;
  const ideas = revealed
    ? [answered && correct === false ? "Why is my answer wrong?" : "Explain the solution in simple words", ...(question.options.length ? ["Why are the other options wrong?"] : [])]
    : ["Explain the concept behind this"];

  async function ask(words: string) {
    const asked = words.trim().slice(0, LIMIT);
    const client = browserClient();
    if (!asked || busy) return;
    if (!client) { setError("Sign-in is not available on this copy of the site."); return; }
    setError("");
    setBusy(true);
    setText("");
    setTurns((list) => [...list, { role: "user", text: asked }]);
    try {
      const { data, error: failed } = await client.functions.invoke("ai-explain", {
        body: { question: asked, course: { code: paper.code, title: paper.subject }, pyq: describe(paper, question, response, revealed), history: turns.slice(-2) },
      });
      const body = data as { answer?: string; error?: string; remaining?: number | null } | null;
      const problem = failed ? await readInvokeError(failed) : body?.error || (body?.answer ? "" : "No answer came back. Try again in a moment.");
      if (problem) throw new Error(problem);
      setTurns((list) => [...list, { role: "assistant", text: body!.answer! }]);
      if (typeof body?.remaining === "number") setRemaining(body.remaining);
    } catch (problem) {
      // Give the question back, so it can be sent again without typing it twice.
      setTurns((list) => list.slice(0, -1));
      setText(asked);
      setError(await readInvokeError(problem));
    } finally {
      setBusy(false);
    }
  }

  if (!open) return (
    <button type="button" className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm hover:bg-hover ${inList ? "" : "max-sm:hidden"}`} onClick={() => setOpen(true)}><Sparkles aria-hidden="true" className="size-4 text-accent" />{user ? "Ask AI" : "Sign in to ask AI"}</button>
  );
  return (
    <section ref={box} aria-label="Ask AI about this question" className="mt-4 scroll-mb-40 scroll-mt-4 rounded-xl border border-line bg-surface p-4 text-sm">
      <div className="flex items-center gap-2">
        <Sparkles aria-hidden="true" className="size-4 text-accent" />
        <h3 className="whitespace-nowrap text-base">Ask AI</h3>
        <span className="text-xs text-muted">{revealed ? "about this question" : "hints only, until you check the answer"}</span>
        <button type="button" className="-my-2 -mr-2 ml-auto min-h-10 rounded-full px-3 text-xs text-muted hover:bg-hover hover:text-ink" onClick={() => setOpen(false)}>Close</button>
      </div>
      {!user ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="text-muted">{enabled ? "Sign in with Google to ask. 20 questions a day." : "AI needs sign-in, which is off on this copy."}</p>
          {enabled && ready && <button type="button" className="min-h-10 rounded-full bg-accent px-4 text-on-accent" onClick={signIn}>Sign in</button>}
        </div>
      ) : (
        <>
          <div role="log" aria-live="polite" className="space-y-3">
            {turns.map((turn, i) => (
              <p key={i} className={`first:mt-3 whitespace-pre-wrap break-words leading-relaxed ${turn.role === "user" ? "ml-auto w-fit max-w-[85%] rounded-xl bg-accent/10 px-3 py-2" : ""}`}>{turn.text}</p>
            ))}
            {busy && <p className="text-muted">Thinking…</p>}
          </div>
          {!busy && (
            <div className="mt-3 flex flex-wrap gap-2">
              {ideas.filter((idea) => !turns.some((turn) => turn.text === idea)).map((idea) => (
                <button key={idea} type="button" className="min-h-9 rounded-full border border-line px-3 text-xs hover:bg-hover" onClick={() => void ask(idea)}>{idea}</button>
              ))}
            </div>
          )}
          <form className="mt-3 flex items-end gap-2" onSubmit={(event) => { event.preventDefault(); void ask(text); }}>
            <textarea aria-label="Your question" value={text} rows={2} maxLength={LIMIT} placeholder="Ask in English or Hinglish"
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void ask(text); } }}
              className="min-w-0 flex-1 resize-y rounded-xl border border-line bg-canvas px-3 py-2 text-base outline-none focus:border-accent sm:text-sm" />
            <button type="submit" disabled={busy || !text.trim()} className="min-h-11 rounded-full bg-accent px-5 text-on-accent disabled:opacity-50">Ask</button>
          </form>
          <p className="mt-2 text-xs text-muted">AI can make mistakes. The official key decides.{remaining != null && ` ${remaining} questions left today.`}</p>
        </>
      )}
      {error && <p role="alert" className="mt-3 text-accent">{error}</p>}
    </section>
  );
}

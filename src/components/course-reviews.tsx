"use client";

import { useCallback, useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase";
import { useCompanion } from "./companion-provider";

type Review = {
  id: string;
  term: string;
  difficulty: number;
  workload: number | null;
  usefulness: number | null;
  grade: string | null;
  body: string | null;
  hidden: boolean;
  iitm: boolean;
  mine: boolean;
  updated_at: string;
};
type Summary = { count: number; difficulty: number | null; workload: number | null; usefulness: number | null } | null;

const TERM_NAMES: Record<string, string> = { "1": "Jan–Apr", "2": "May–Aug", "3": "Sep–Dec" };
const GRADES = ["S", "A", "B", "C", "D", "E", "U"];

function termLabel(id: string) {
  const m = id.match(/^(\d{4})f([123])$/);
  return m ? `${TERM_NAMES[m[2]]} ${m[1]}` : id;
}


// Green for easy/light/useful, red for hard/heavy/not useful (same palette as the old site).
const HEAT = ["#2e9e5b", "#7cb342", "#e0a400", "#e8772e", "#d23c3c"];
const heat = (n: number, highIsBad: boolean) => HEAT[highIsBad ? n - 1 : 5 - n];

function StarsView({ value, highIsBad, size = "text-base" }: { value: number | null; highIsBad: boolean; size?: string }) {
  const n = value == null ? 0 : Math.round(value);
  return (
    <span aria-hidden="true" className={`inline-flex leading-none ${size}`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} style={{ color: i <= n ? heat(n, highIsBad) : "var(--line)" }}>★</span>)}
    </span>
  );
}

function Stat({ label, value, highIsBad, big }: { label: string; value: number | null; highIsBad: boolean; big?: boolean }) {
  return (
    <div title={`${label}: ${value == null ? "no data" : `${Number(value).toFixed(1)} of 5`}`}>
      <p className="text-[11px] uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 flex items-center gap-2">
        <StarsView value={value} highIsBad={highIsBad} size={big ? "text-lg" : "text-sm"} />
        {big && <span className="mono text-sm text-ink">{value == null ? "-" : Number(value).toFixed(1)}</span>}
      </p>
    </div>
  );
}

function StarPicker({ value, onChange, optional, highIsBad, label, ends }: { value: number | null; onChange: (v: number | null) => void; optional?: boolean; highIsBad: boolean; label: string; ends: [string, string] }) {
  const [hover, setHover] = useState(0);
  const show = hover || value || 0;
  return (
    <div>
      <div role="group" aria-label={label} className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-label={`${n} of 5`} aria-pressed={value === n} onMouseEnter={() => setHover(n)}
            onClick={() => onChange(optional && value === n ? null : n)}
            className="h-9 w-9 rounded text-2xl leading-none" style={{ color: n <= show ? heat(show, highIsBad) : "var(--line)" }}>★</button>
        ))}
      </div>
      <p className="flex w-[11.25rem] justify-between text-[11px] text-muted"><span>{ends[0]}</span><span>{ends[1]}</span></p>
    </div>
  );
}

function Chips<T extends string | number>({ options, value, onChange, optional, disabled }: { options: { v: T; label: string }[]; value: T | null; onChange: (v: T | null) => void; optional?: boolean; disabled?: (v: T) => boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const off = disabled?.(o.v) ?? false;
        return (
          <button key={String(o.v)} type="button" disabled={off} aria-pressed={value === o.v} onClick={() => onChange(optional && value === o.v ? null : o.v)}
            className={`rounded-lg border px-2.5 py-1 text-sm ${value === o.v ? "border-accent bg-accent text-on-accent" : "border-line bg-canvas hover:border-accent"} disabled:opacity-35 disabled:hover:border-line`}>{o.label}</button>
        );
      })}
    </div>
  );
}

export function CourseReviews({ code, forum }: { code: string; forum?: { as_of?: string; items: { term: string; text: string }[] } }) {
  const { enabled, user, profile, signIn } = useCompanion();
  const [summary, setSummary] = useState<Summary>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [editing, setEditing] = useState(false);
  const isMod = profile?.role === "moderator" || profile?.role === "admin";

  const load = useCallback(async () => {
    const client = browserClient();
    if (!client) { setState("ready"); return; }
    const { data, error } = await client.rpc("course_reviews_list", { p_course: code });
    if (error) { setState("error"); return; }
    setSummary(data?.summary ?? null);
    setReviews((data?.reviews || []) as Review[]);
    setState("ready");
  }, [code]);

  useEffect(() => { if (enabled) load(); else setState("ready"); }, [enabled, user, load]);

  const mine = reviews.find((r) => r.mine) || null;

  async function remove() {
    const client = browserClient();
    if (!client || !window.confirm(`Delete your review of ${code}?`)) return;
    await client.rpc("delete_course_review", { p_course: code });
    load();
  }
  async function moderate(review: Review) {
    const client = browserClient();
    if (!client) return;
    await client.rpc("moderate_course_review", { p_id: review.id, p_hidden: !review.hidden });
    load();
  }

  return (
    <div className="space-y-8">
      {forum?.items?.length ? (
        <section>
          <h2 className="text-2xl">What students said on the forum</h2>
          <p className="mt-1 text-sm text-muted">A summary of Discourse threads about {code}{forum.as_of ? `, as of ${forum.as_of}` : ""}.</p>
          <ol className="mt-3 space-y-0">
            {forum.items.map((item) => (
              <li key={item.term + item.text.slice(0, 12)} className="grid gap-1 border-b border-line py-3 text-sm last:border-0 sm:grid-cols-[6rem_1fr] sm:gap-4">
                <span className="mono text-xs leading-6 text-accent">{item.term}</span>
                <p className="leading-6">{item.text}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section>
        <h2 className="text-2xl">Student reviews</h2>
        {!enabled ? (
          <p className="mt-2 text-sm text-muted">Written reviews need sign-in, which is not switched on for this copy of the site.</p>
        ) : state === "loading" ? (
          <p className="mt-2 text-sm text-muted">Loading reviews…</p>
        ) : state === "error" ? (
          <p className="mt-2 text-sm text-muted">Could not load reviews right now.</p>
        ) : (
          <>
            <div className="panel mt-3 flex flex-wrap items-center gap-x-8 gap-y-4 p-5">
              <p className="font-serif text-2xl text-heading">{summary?.count ? `${summary.count} ${summary.count === 1 ? "review" : "reviews"}` : "No reviews yet"}</p>
              {summary?.count ? (
                <>
                  <Stat label="Difficulty" value={summary.difficulty} highIsBad big />
                  <Stat label="Workload" value={summary.workload} highIsBad big />
                  <Stat label="Usefulness" value={summary.usefulness} highIsBad={false} big />
                </>
              ) : null}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {!user ? (
                <button type="button" onClick={signIn} className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent">Sign in to write a review</button>
              ) : !editing ? (
                <button type="button" onClick={() => setEditing(true)} className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent">{mine ? "Edit your review" : "Write a review"}</button>
              ) : null}
              <p className="text-xs text-muted">{user ? "Your name is never shown. Only the term, ratings and text." : "Reading is open to everyone. Your name is never shown."}</p>
            </div>
            {editing && user && <ReviewForm code={code} mine={mine} onDone={() => { setEditing(false); load(); }} />}
            {reviews.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Be the first to tell others what this course was like.</p>
            ) : (
              <ul className="mt-4">
                {reviews.map((r) => (
                  <li key={r.id} className={`border-b border-line py-4 last:border-0 ${r.hidden ? "opacity-60" : ""}`}>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="font-medium text-ink">{termLabel(r.term)}</span>
                      {r.grade && <span>Grade {r.grade}</span>}
                      {r.iitm && <span className="rounded-full border border-line px-2">IITM student</span>}
                      {r.mine && <span className="rounded-full border border-accent px-2 text-accent">You</span>}
                      {r.hidden && <span className="rounded-full border border-line px-2">Hidden</span>}
                      <span className="ml-auto">{new Date(r.updated_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                      <Stat label="Difficulty" value={r.difficulty} highIsBad />
                      {r.workload ? <Stat label="Workload" value={r.workload} highIsBad /> : null}
                      {r.usefulness ? <Stat label="Usefulness" value={r.usefulness} highIsBad={false} /> : null}
                    </div>
                    {r.body && <p className="mt-2 whitespace-pre-line text-sm leading-6">{r.body}</p>}
                    {(r.mine || isMod) && (
                      <div className="mt-2 flex gap-3 text-xs">
                        {r.mine && <button type="button" className="text-accent hover:underline" onClick={() => setEditing(true)}>Edit</button>}
                        {r.mine && <button type="button" className="text-muted hover:text-ink hover:underline" onClick={remove}>Delete</button>}
                        {isMod && <button type="button" className="text-muted hover:text-ink hover:underline" onClick={() => moderate(r)}>{r.hidden ? "Unhide" : "Hide"}</button>}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function ReviewForm({ code, mine, onDone }: { code: string; mine: Review | null; onDone: () => void }) {
  const now = new Date();
  const curY = now.getFullYear();
  const curF = now.getMonth() < 4 ? 1 : now.getMonth() < 8 ? 2 : 3;
  const years = Array.from({ length: curY - 2020 }, (_, i) => curY - i);
  const tm = /^(20\d\d)f([123])$/.exec(mine?.term || "");
  const [pickY, setPickY] = useState<number | null>(tm ? Number(tm[1]) : null);
  const [pickF, setPickF] = useState<number | null>(tm ? Number(tm[2]) : null);
  const term = pickY && pickF ? `${pickY}f${pickF}` : "";
  const [grade, setGrade] = useState(mine?.grade || "");
  const [difficulty, setDifficulty] = useState<number | null>(mine?.difficulty ?? null);
  const [workload, setWorkload] = useState<number | null>(mine?.workload ?? null);
  const [usefulness, setUsefulness] = useState<number | null>(mine?.usefulness ?? null);
  const [body, setBody] = useState(mine?.body || "");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const label = "text-xs uppercase tracking-wide text-muted";

  async function save() {
    if (!term) return setErr("Choose the year and term you took this course.");
    if (!difficulty) return setErr("Rate the difficulty from 1 to 5.");
    if (/(https?:\/\/|www\.)/i.test(body)) return setErr("Links are not allowed in reviews.");
    const client = browserClient();
    if (!client) return setErr("Could not reach the server.");
    setBusy(true);
    const { error } = await client.rpc("submit_course_review", {
      p_course: code, p_term: term, p_difficulty: difficulty, p_workload: workload, p_usefulness: usefulness,
      p_grade: grade || null, p_body: body.trim() || null,
    });
    setBusy(false);
    if (error) return setErr(error.message || "Could not save the review.");
    onDone();
  }

  return (
    <div className="panel mt-4 grid gap-4 p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid content-start gap-1.5"><span className={label}>Term you took it <span className="text-accent">*</span></span>
          <Chips options={years.map((y) => ({ v: y, label: String(y) }))} value={pickY} onChange={(y) => { setPickY(y); if (y === curY && pickF && pickF > curF) setPickF(null); }} />
          <Chips options={[{ v: 1, label: "Jan–Apr" }, { v: 2, label: "May–Aug" }, { v: 3, label: "Sep–Dec" }]} value={pickF} onChange={setPickF} disabled={(f) => pickY === curY && f > curF} />
        </div>
        <div className="grid content-start gap-1.5"><span className={label}>Your grade (optional)</span>
          <Chips options={GRADES.map((g) => ({ v: g, label: g }))} value={grade || null} onChange={(g) => setGrade(g || "")} optional />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-1"><span className={label}>Difficulty <span className="text-accent">*</span></span><StarPicker label="Difficulty" value={difficulty} onChange={setDifficulty} highIsBad ends={["Easy", "Hard"]} /></div>
        <div className="grid gap-1"><span className={label}>Workload</span><StarPicker label="Workload" value={workload} onChange={setWorkload} optional highIsBad ends={["Light", "Heavy"]} /></div>
        <div className="grid gap-1"><span className={label}>Usefulness</span><StarPicker label="Usefulness" value={usefulness} onChange={setUsefulness} optional highIsBad={false} ends={["Not much", "Very"]} /></div>
      </div>
      <label className="grid gap-1.5"><span className={label}>Your review</span>
        <textarea value={body} maxLength={1500} onChange={(e) => setBody(e.target.value)} placeholder="What helped, what to watch out for, how you prepared. No links, please."
          className="min-h-[7rem] w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm outline-none focus:border-accent" />
        <span className="mono text-right text-[11px] text-muted">{body.length} / 1500</span>
      </label>
      {err && <p className="text-sm text-accent">{err}</p>}
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={save} className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent disabled:opacity-60">{mine ? "Save changes" : "Post review"}</button>
        <button type="button" onClick={onDone} className="rounded-full border border-line px-4 py-1.5 text-sm hover:bg-hover">Cancel</button>
      </div>
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Bookmark, Check, ChevronLeft, ClipboardList, Flag, Lightbulb, NotebookPen, Pencil, Sparkles, X } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { goBack } from "@/lib/go-back";
import type { CheatSheets } from "@/lib/notes";
import { noteUrl } from "../notes/use-last-read";
import { pyqAsset } from "@/lib/pyq/assets";
import { loadPractice, sourcePaperId, touchLists, updateMistakes } from "@/lib/pyq/collect";
import { deleteDrawings, questionKey, redoDrawing, setActiveDrawing, undoDrawing, type Brush } from "@/lib/pyq/drawings";
import { syncPyq } from "@/lib/pyq/sync";
import { gradeQuestion, hasResponse, nextStatus, takesText } from "@/lib/pyq/grade";
import { loadWeeks, weekLabel } from "@/lib/pyq/weeks";
import { useCompanion } from "../companion-provider";
import { DialogActions, MoreMenu, PracticeDialog, type MenuItem } from "./practice-dialogs";
import {
  BOOKMARKS_KEY,
  attemptKey,
  bestKey,
  examLabel,
  pdfHref,
  slotLabel,
  type AttemptStatus,
  type CatalogPaper,
  type PyqContentBlock,
  type PyqPaper,
  type PyqQuestion,
  type ResponseValue,
} from "@/lib/pyq/types";

// Drawing is only for learning mode, so exam mode never downloads it.
const QuestionDrawing = dynamic(() => import("./draw-canvas"), { ssr: false });
const DrawToolbar = dynamic(() => import("./draw-toolbar").then((file) => file.DrawToolbar), { ssr: false });
const AskAi = dynamic(() => import("./ask-ai"), { ssr: false });
const RoughSheet = dynamic(() => import("./rough-sheet"), { ssr: false });

type Mode = "cbt" | "learn";
type Phase = "exam" | "review";
type Saved = {
  responses: Record<string, ResponseValue>;
  index: number;
  remainingMs: number;
  deadline?: number | null;
  paused?: boolean;
  submitted?: boolean;
  mode?: Mode;
  updatedAt?: number;
};

const EMPTY: ResponseValue = { optionIds: [], nat: "", status: "not_visited" };

/** When learning mode became the default; before that every paper opened as a timed exam. */
const LEARNING_FIRST_SINCE = Date.parse("2026-12-25T07:50:00Z");

function durationFor(examType: string) {
  return (examType === "endterm" ? 120 : 60) * 60 * 1000;
}

function paintClock(node: HTMLElement | null, ms: number) {
  if (!node) return;
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  node.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  node.classList.toggle("text-accent", total <= 300);
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function saveAttempt(paperId: string, attempt: Saved) {
  try { localStorage.setItem(attemptKey(paperId), JSON.stringify({ ...attempt, updatedAt: Date.now() })); return true; }
  catch { return false; }
}

function timeLeft(remaining: number, deadline: number | null) {
  return deadline === null ? remaining : Math.max(0, deadline - Date.now());
}

const isMarked = (status?: AttemptStatus) => status === "marked" || status === "answered_marked";
/** Steps that question the official key are shown apart from the working, and never as a hint. */
const isNote = (step: { html?: string }) => /^\s*(<p>)?\s*Note:/i.test(step.html || "");

function answerKeyLabel(source?: string) {
  if (source === "official") return "Official key";
  if (source === "generated") return "Generated practice key";
  return "Answer key";
}

export function PracticeSession({ paperId, card, fresh = false, startAt = "", cheats }: { paperId: string; card: CatalogPaper | null; fresh?: boolean; startAt?: string; cheats?: CheatSheets }) {
  const [paper, setPaper] = useState<PyqPaper | null>(null);
  const [missing, setMissing] = useState(false);
  const [mode, setMode] = useState<Mode>("learn");
  const [scroll, setScroll] = useState(false);
  const [phase, setPhase] = useState<Phase>("exam");
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, ResponseValue>>({});
  const [palette, setPalette] = useState(false);
  const [paused, setPaused] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [hints, setHints] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState("all");
  const [draw, setDraw] = useState(false);
  const cheatSet = paper ? cheats?.[paper.code] : undefined;
  const [weekIds, setWeekIds] = useState<Record<string, string[]> | null>(null);
  useEffect(() => {
    if (!paper || !cheatSet) return;
    let live = true;
    void loadWeeks(paper.code).then((data) => { if (live && data) setWeekIds(data.weeks); });
    return () => { live = false; };
  }, [paper, cheatSet]);
  /** Question whose rough sheet is open. With one question on screen the sheet follows it. */
  const [sheet, setSheet] = useState<string | null>(null);
  const [brush, setBrush] = useState<Brush>({ tool: "pen", color: "#3b82f6", size: 2.5 });
  /** The question whose Ask AI box was opened from outside the box, and how many times. */
  const [asked, setAsked] = useState({ id: "", times: 0 });
  const [dialog, setDialog] = useState<"submit" | "restart" | "clock" | "keys" | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const { client: cloud, user: student } = useCompanion();
  const freshStart = useRef(fresh);
  const remain = useRef(durationFor(card?.examType || "quiz1"));
  const deadline = useRef<number | null>(null);
  const responsesRef = useRef(responses);
  const indexRef = useRef(index);
  responsesRef.current = responses;
  indexRef.current = index;

  const scored = useMemo(() => (paper?.questions || []).filter((question) => !question.skipFromScore), [paper]);
  const question = scored[index] || null;

  // The session covers the page, so the page behind it must not scroll.
  const opened = Boolean(paper);
  useEffect(() => {
    if (!opened) return;
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = "hidden";
    return () => { style.overflow = before; };
  }, [opened]);

  // "Try it" in What's new opens a paper with one tool ready. The address loses it, so a reload does not open it again.
  useEffect(() => {
    if (!opened) return;
    const params = new URLSearchParams(window.location.search), tool = params.get("tool"), first = question?.questionId;
    if (!tool || !first) return;
    params.delete("tool");
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?${params.toString()}`);
    if (mode !== "learn") changeMode("learn");
    if (tool === "draw") setDraw(true);
    if (tool === "rough") setSheet(first);
    if (tool === "ai") setAsked({ id: first, times: 1 });
  // Only when the paper opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened]);

  // Start each question at its top; in the all-questions view, move to the current one.
  const currentId = question?.questionId;
  useEffect(() => {
    if (scroll) document.getElementById(`pyq-${currentId}`)?.scrollIntoView({ block: "start" });
    else {
      page.current?.scrollTo({ top: 0 });
      // Ready to type at once with a mouse and keyboard; on touch screens this would pop up the keyboard.
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) document.getElementById(`nat-${currentId}`)?.focus({ preventScroll: true });
    }
  }, [currentId, phase, scroll]);

  useEffect(() => {
    let stop = false;
    const kept = freshStart.current ? null : readJson<Saved | null>(attemptKey(paperId), null);
    loadPractice(paperId, Object.keys(kept?.responses || {}))
      .then((data) => {
        if (!data?.questions.some((item) => !item.skipFromScore)) throw new Error("missing");
        if (stop) return;
        if (freshStart.current) {
          freshStart.current = false;
          try { localStorage.removeItem(attemptKey(paperId)); } catch { /* ignore */ }
          const params = new URLSearchParams(window.location.search);
          params.delete("fresh");
          window.history.replaceState(window.history.state, "", `${window.location.pathname}?${params.toString()}`);
        }
        const saved = readJson<Saved | null>(attemptKey(paperId), null);
        const initial: Record<string, ResponseValue> = {};
        data.questions.filter((item) => !item.skipFromScore).forEach((item) => {
          initial[item.questionId] = saved?.responses?.[item.questionId] || { ...EMPTY };
        });
        if (initial[data.questions.find((item) => !item.skipFromScore)?.questionId || ""]?.status === "not_visited") {
          const first = data.questions.find((item) => !item.skipFromScore);
          if (first && !saved) initial[first.questionId] = { ...EMPTY, status: "not_answered" };
        }
        setPaper(data);
        setResponses(initial);
        const jump = startAt ? data.questions.filter((item) => !item.skipFromScore).findIndex((item) => item.questionId === startAt) : -1;
        const index = jump >= 0 ? jump : Math.max(0, Math.min(saved?.index ?? 0, Object.keys(initial).length - 1));
        if (jump >= 0 && initial[startAt]?.status === "not_visited") initial[startAt] = { ...initial[startAt], status: "not_answered" };
        // Papers open in learning mode. One that was only looked at while exam mode was the default counts as new.
        const untouched = !!saved && !saved.submitted && (saved.updatedAt || 0) < LEARNING_FIRST_SINCE
          && !Object.values(initial).some((item) => item.nat || item.optionIds.length);
        const restoredMode = !saved || untouched ? "learn" : saved.mode ?? (jump >= 0 ? "learn" : "cbt");
        const restoredPause = saved?.paused ?? false;
        const remainingMs = saved?.remainingMs ?? durationFor(data.examType);
        remain.current = remainingMs;
        deadline.current = restoredMode === "cbt" && !restoredPause && !saved?.submitted
          ? saved?.deadline ?? Date.now() + remainingMs
          : null;
        setIndex(index);
        setPaused(restoredPause);
        if (saved?.submitted) setPhase("review");
        setMode(restoredMode);
        saveAttempt(paperId, { responses: initial, index, remainingMs, deadline: deadline.current,
          submitted: saved?.submitted, mode: restoredMode, paused: restoredPause });
        setBookmarks(readJson<string[]>(BOOKMARKS_KEY, []).filter((id) => Object.hasOwn(initial, id)));
      })
      .catch(() => { if (!stop) setMissing(true); });
    return () => { stop = true; };
  }, [paperId]);

  const persist = useCallback((submitted = phase === "review", savedMode = mode, savedPause = paused) => {
    const payload: Saved = {
      responses: responsesRef.current,
      index: indexRef.current,
      remainingMs: timeLeft(remain.current, deadline.current),
      deadline: deadline.current,
      submitted,
      mode: savedMode,
      paused: savedPause,
    };
    const node = document.getElementById("pyq-saved");
    const saved = saveAttempt(paperId, payload);
    const message = saved ? "All responses saved" : "Could not save on this device";
    if (node && node.textContent !== message) node.textContent = message;
    // Phones have no room for the routine message, but a failed save must show.
    node?.classList.toggle("max-sm:sr-only", saved);
  }, [mode, paperId, paused, phase]);

  useEffect(() => {
    if (!paper || !student) return;
    // Upload progress when the student leaves the tab, and every two minutes while they work.
    const save = () => { persist(); void syncPyq(cloud, student.id); };
    const onHide = () => { if (document.visibilityState === "hidden") save(); };
    document.addEventListener("visibilitychange", onHide);
    const timer = window.setInterval(save, 120000);
    return () => { document.removeEventListener("visibilitychange", onHide); window.clearInterval(timer); };
  }, [paper, student, cloud, persist]);

  useEffect(() => {
    if (!paper) return;
    const timer = window.setTimeout(() => persist(), 300);
    return () => window.clearTimeout(timer);
  }, [responses, index, paper, persist]);

  function update(questionId: string, recipe: (current: ResponseValue) => ResponseValue) {
    setResponses((current) => {
      const prev = current[questionId] || { ...EMPTY };
      return { ...current, [questionId]: recipe(prev) };
    });
  }

  /** Changing an answer hides the old result, so the question can be tried again. */
  function hideResult(questionId: string) {
    setRevealed((current) => current[questionId] ? { ...current, [questionId]: false } : current);
  }

  function choose(question: PyqQuestion, optionId: string) {
    hideResult(question.questionId);
    update(question.questionId, (current) => {
      const optionIds = question.type === "msq"
        ? current.optionIds.includes(optionId) ? current.optionIds.filter((id) => id !== optionId) : [...current.optionIds, optionId]
        : [optionId];
      const answered = optionIds.length > 0;
      return { ...current, optionIds, status: nextStatus(current.status, answered) };
    });
  }

  function setNat(question: PyqQuestion, nat: string) {
    hideResult(question.questionId);
    update(question.questionId, (current) => ({ ...current, nat, status: nextStatus(current.status, hasResponse(question, { ...current, nat })) }));
  }

  function clearResponse(question: PyqQuestion) {
    hideResult(question.questionId);
    update(question.questionId, (current) => ({ optionIds: [], nat: "", status: nextStatus(current.status, false, current.status === "marked" || current.status === "answered_marked") }));
  }

  function mark(question: PyqQuestion, andNext = false) {
    update(question.questionId, (current) => {
      return { ...current, status: nextStatus(current.status, hasResponse(question, current), andNext || !isMarked(current.status)) };
    });
    if (andNext) go(1);
  }

  function go(step: number) { goTo(indexRef.current + step); }

  function goTo(target: number) {
    if (scored.length === 0) return;
    const next = Math.min(scored.length - 1, Math.max(0, target));
    const { questionId } = scored[next];
    setResponses((current) => {
      const prev = current[questionId] || EMPTY;
      if (prev.status !== "not_visited") return current;
      return { ...current, [questionId]: { ...prev, status: "not_answered" } };
    });
    indexRef.current = next;
    setIndex(next);
  }

  function next() {
    if (index === scored.length - 1) setDialog("submit");
    else go(1);
  }

  /** Enter: check first in learning mode, then move on. */
  function advance() {
    if (!question) return;
    const { questionId } = question;
    if (mode === "learn" && !revealed[questionId]) setRevealed((current) => ({ ...current, [questionId]: true }));
    else next();
  }

  function pick(next: number) {
    setPalette(false);
    goTo(next);
    if (scroll) document.getElementById(`pyq-${scored[next].questionId}`)?.scrollIntoView({ block: "start" });
  }

  function submit() {
    if (!paper) return;
    const grades = scored.map((item) => gradeQuestion(item, responses[item.questionId]));
    const keyed = grades.filter((grade) => grade.keyed);
    const earned = keyed.reduce((sum, grade) => sum + grade.earned, 0);
    const max = keyed.reduce((sum, grade) => sum + grade.max, 0);
    const wrong: string[] = [];
    const right: string[] = [];
    scored.forEach((item, i) => {
      if (!grades[i].keyed || !hasResponse(item, responses[item.questionId])) return;
      (grades[i].correct ? right : wrong).push(item.questionId);
    });
    updateMistakes(wrong, right);
    try {
      const previous = readJson<{ earned: number; max: number } | null>(bestKey(paperId), null);
      const better = !previous || !previous.max || (max > 0 && earned / max > previous.earned / previous.max);
      if (better) localStorage.setItem(bestKey(paperId), JSON.stringify({ earned, max }));
    } catch { /* ignore */ }
    remain.current = timeLeft(remain.current, deadline.current);
    deadline.current = null;
    setDialog(null);
    setPalette(false);
    setFilter("all");
    setPhase("review");
    persist(true);
    void syncPyq(cloud, student?.id);
  }

  function changeMode(next: Mode) {
    if (next === mode) return;
    remain.current = timeLeft(remain.current, deadline.current);
    deadline.current = next === "cbt" && !paused ? Date.now() + remain.current : null;
    setMode(next);
    setDraw(false);
    setSheet(null);
    setScroll(false);
    persist(false, next);
  }

  function togglePause() {
    const next = !paused;
    remain.current = timeLeft(remain.current, deadline.current);
    deadline.current = next ? null : Date.now() + remain.current;
    setPaused(next);
    persist(false, mode, next);
  }

  function startAgain() {
    if (!paper) return;
    if (/^(mix|review|week)-/.test(paperId)) {
      // A new random set (or the current mistakes list) needs a fresh load.
      try { localStorage.removeItem(attemptKey(paperId)); } catch { /* ignore */ }
      const params = new URLSearchParams(window.location.search);
      params.set("fresh", "1");
      params.delete("q");
      window.location.replace(`${window.location.pathname}?${params.toString()}`);
      return;
    }
    void deleteDrawings(scored.map((item) => item.questionId));
    const fresh: Record<string, ResponseValue> = {};
    scored.forEach((item, i) => { fresh[item.questionId] = i === 0 ? { ...EMPTY, status: "not_answered" } : { ...EMPTY }; });
    remain.current = durationFor(paper.examType);
    deadline.current = mode === "cbt" ? Date.now() + remain.current : null;
    responsesRef.current = fresh;
    indexRef.current = 0;
    setResponses(fresh);
    setIndex(0);
    setPaused(false);
    setRevealed({});
    setHints({});
    setFilter("all");
    setScroll(false);
    setDialog(null);
    setPalette(false);
    setPhase("exam");
    saveAttempt(paperId, { responses: fresh, index: 0, remainingMs: remain.current, deadline: deadline.current, submitted: false, mode, paused: false });
  }

  function resetClock() {
    if (!paper) return;
    remain.current = durationFor(paper.examType);
    deadline.current = paused ? null : Date.now() + remain.current;
    persist();
  }

  function toggleBookmark(questionId: string) {
    const remove = bookmarks.includes(questionId);
    const saved = new Set(readJson<string[]>(BOOKMARKS_KEY, bookmarks));
    if (remove) saved.delete(questionId);
    else saved.add(questionId);
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...saved]));
      touchLists();
      const questionIds = new Set(scored.map((question) => question.questionId));
      setBookmarks([...saved].filter((id) => questionIds.has(id)));
    } catch {
      setBookmarks(remove ? bookmarks.filter((id) => id !== questionId) : [...bookmarks, questionId]);
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const nat = target.id?.startsWith("nat-") ? target as HTMLInputElement : null;
      if (phase !== "exam" || dialog || !question) return;
      const typing = target.matches("input, textarea, [contenteditable=true]") || target.closest("[role=menu]");
      if (mode === "learn" && !typing && !event.altKey) {
        const letter = event.key.toLowerCase();
        if (event.ctrlKey || event.metaKey) {
          if ((draw || sheet) && (letter === "z" || letter === "y")) {
            event.preventDefault();
            if (letter === "y" || event.shiftKey) redoDrawing(); else undoDrawing();
          }
          return;
        }
        if (!event.repeat && letter === "d") { setDraw((on) => !on); return; }
        if (!event.repeat && letter === "r") { setSheet((open) => open ? null : question.questionId); return; }
        if (event.key === "Escape" && (sheet || draw)) { if (sheet) setSheet(null); else setDraw(false); return; }
        // While drawing, a stray key must not change the answer or the question.
        if (draw || sheet) return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Enter" && !event.repeat && !event.isComposing) {
        if (scroll) {
          if (nat && mode === "learn") setRevealed((current) => ({ ...current, [nat.id.slice(4)]: true }));
          return;
        }
        // Enter still selects a focused option or presses a focused control; a chosen option moves on.
        const chosen = target.matches("[data-option][aria-pressed=true]");
        if (!nat && !chosen && target.closest("button, a, input, textarea, [role=menu]")) return;
        event.preventDefault();
        advance();
        return;
      }
      if (scroll || target.closest("textarea, [role=menu]") || target.tagName === "INPUT" && !(nat && !nat.value && event.key.startsWith("Arrow"))) return;
      const key = event.key.toLowerCase();
      if (key === "arrowright") { event.preventDefault(); go(1); }
      if (key === "arrowleft") { event.preventDefault(); go(-1); }
      if (key === "m") mark(question);
      if (key === "b") toggleBookmark(question.questionId);
      const option = question.type === "nat" ? undefined : question.options[Number(key) - 1];
      if (option) { (document.activeElement as HTMLElement | null)?.blur(); choose(question, option.id); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Undo starts with the question on screen until something else is drawn.
  const drawingOn = question?.questionId;
  useEffect(() => { if (draw && !sheet && drawingOn) setActiveDrawing(questionKey(drawingOn)); }, [draw, sheet, drawingOn]);

  const listPaper = paper ?? card;
  const papersHref = listPaper ? `/practice/?${new URLSearchParams({ code: listPaper.code, exam: listPaper.examType })}` : "/practice/";

  if (missing || (card && card.parseStatus !== "ok" && !paper)) {
    return (
      <div className="panel p-5">
        <h1>{paperId.startsWith("review-") ? "Nothing to review yet" : "Paper not available"}</h1>
        <p className="mt-2 text-sm text-muted">{paperId.startsWith("review-")
          ? "Questions you get wrong in a submitted paper, and questions you bookmark, collect here."
          : paperId.startsWith("mix-") ? "No practice-ready papers with answer keys for this exam yet." : "This paper could not be opened. It may not be ready for practice yet, or you may be offline."}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="rounded-full border border-line px-4 py-1.5 text-sm" onClick={() => window.location.reload()}>Try again</button>
          {card && <a className="rounded-full bg-accent px-4 py-1.5 text-sm text-on-accent" href={pdfHref(card.driveFileId)} target="_blank" rel="noreferrer">Download PDF</a>}
          <Link href={papersHref} className="rounded-full border border-line px-4 py-1.5 text-sm">Back to papers</Link>
        </div>
      </div>
    );
  }
  if (!paper || !question && phase === "exam") return <p className="text-sm text-muted">Opening the paper…</p>;

  const grades = scored.map((item) => ({ question: item, grade: gradeQuestion(item, responses[item.questionId]), response: responses[item.questionId] }));
  const keyed = grades.filter((row) => row.grade.keyed);
  const earned = keyed.reduce((sum, row) => sum + row.grade.earned, 0);
  const max = keyed.reduce((sum, row) => sum + row.grade.max, 0);

  const last = index === scored.length - 1;
  const response = question ? responses[question.questionId] || EMPTY : EMPTY;
  const answered = grades.filter((row) => hasResponse(row.question, row.response)).length;
  const marked = grades.filter((row) => isMarked(row.response?.status)).length;
  const canClear = !!question && (!!response.nat || response.optionIds.length > 0);
  const menu: MenuItem[] = [
    ...(phase === "exam" && question && !scroll && !last ? [{ label: "Mark for review & next", phone: true, onSelect: () => mark(question, true) }] : []),
    ...(phase === "exam" && question && !scroll && canClear ? [{ label: "Clear response", phone: true, onSelect: () => clearResponse(question) }] : []),
    { label: "Start again", onSelect: () => setDialog("restart") },
    ...(phase === "exam" && mode === "cbt" ? [{ label: "Reset timer", onSelect: () => setDialog("clock") }] : []),
    ...(phase === "exam" ? [{ label: "Keyboard shortcuts", onSelect: () => setDialog("keys") }] : []),
    ...(paper.driveFileId && !/^(mix|review|week)-/.test(paperId) ? [{ label: "Open original PDF", href: pdfHref(paper.driveFileId) }] : []),
  ];
  const cheatWeek = (question && weekIds && Object.entries(weekIds).find(([, ids]) => ids.includes(question.questionId))?.[0]) || /^week-.+-(\d+)$/.exec(paperId)?.[1];
  const sheetQuestion = phase === "exam" && mode === "learn" && sheet ? (scroll && scored.find((item) => item.questionId === sheet)) || question : null;
  // Text, shapes and moving belong to the rough sheet; on the question those fall back to the pen.
  const questionBrush: Brush = ["pen", "fade", "eraser"].includes(brush.tool) ? brush : { ...brush, tool: "pen" };
  const block = (item: PyqQuestion) => (
    <QuestionBlock key={item.questionId} paper={paper} question={item} response={responses[item.questionId] || EMPTY} mode={mode}
      revealed={!!revealed[item.questionId]} hints={hints[item.questionId] || 0} bookmarked={bookmarks.includes(item.questionId)}
      inList={scroll} asked={asked.id === item.questionId ? asked.times : 0} onChoose={choose} onNat={setNat} brush={questionBrush} drawing={draw}
      sheetOpen={sheetQuestion?.questionId === item.questionId} onSheet={() => setSheet((open) => open && sheetQuestion?.questionId === item.questionId ? null : item.questionId)}
      onCheck={() => setRevealed((current) => ({ ...current, [item.questionId]: true }))}
      onHint={() => setHints((current) => ({ ...current, [item.questionId]: (current[item.questionId] || 0) + 1 }))}
      onBookmark={() => toggleBookmark(item.questionId)} />
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-canvas text-ink" onClick={(event) => {
      // After a mouse click, drop focus so the next Enter checks or moves on instead of pressing the same button.
      const button = (event.target as HTMLElement).closest("button");
      if (event.detail > 0 && button && !button.matches("[data-option], [aria-haspopup]")) button.blur();
    }}>
      <header className="relative z-20 flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 border-b border-line bg-surface px-3 py-1.5 sm:px-4">
        <Link href={papersHref} onClick={(event) => { persist(); goBack(event); }} className="-ml-1.5 inline-flex min-h-10 shrink-0 items-center gap-0.5 rounded-full border border-line pl-2 pr-3 text-sm text-ink hover:bg-hover"><ChevronLeft aria-hidden="true" className="size-4" />Back</Link>
        <p className="min-w-0 flex-1 truncate text-sm"><span className="font-medium">{paper.code}</span> · {examLabel(paper.examType)} · {paper.term}{paper.slot && paper.slot !== "NA" ? ` ${slotLabel(paper.slot)}` : ""}</p>
        <button type="button" className="hidden min-h-9 rounded-full border border-line px-3 text-xs hover:bg-hover sm:block" onClick={() => setDialog("restart")}>Start again</button>
        {phase === "exam" && (
          <div className="order-last flex w-full items-center justify-between gap-2 sm:order-none sm:w-auto">
            <div role="group" aria-label="Practice mode" className="flex rounded-full border border-line bg-canvas p-0.5 text-xs">
              {(["cbt", "learn"] as const).map((item) => (
                <button key={item} type="button" aria-pressed={mode === item} onClick={() => changeMode(item)}
                  title={item === "cbt" ? "Timed, answers shown after you submit" : "Untimed, with hints and answers"}
                  className={`min-h-9 rounded-full px-3 ${mode === item ? "bg-accent text-on-accent" : "text-muted hover:text-ink"}`}>{item === "cbt" ? "CBT mode" : "Learning mode"}</button>
              ))}
            </div>
            {mode === "learn" && <button type="button" className={`min-h-9 rounded-full border px-3 text-xs ${scroll ? "border-accent bg-accent/10" : "border-line hover:bg-hover"}`} onClick={() => setScroll((value) => !value)}>{scroll ? "One question" : "Reading view"}</button>}
            {mode === "learn" && <button type="button" aria-pressed={draw} aria-label="Draw on the question" title="Draw on the question (D)" className={`${scroll ? "" : "max-sm:hidden"} inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border text-xs sm:px-3 ${draw ? "border-accent bg-accent text-on-accent" : "border-line hover:bg-hover"}`} onClick={() => setDraw((on) => !on)}><Pencil aria-hidden="true" className="size-3.5" /><span className="max-sm:hidden">Draw</span></button>}
            {mode === "learn" && cheatSet && <a href={noteUrl(cheatSet.slug, cheatWeek && cheatSet.weeks.includes(cheatWeek) ? `week-${cheatWeek}-cheat` : "")} target="_blank" rel="noopener" title="Open the cheat sheet for this question's week in a new tab" className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-line px-3 text-xs hover:bg-hover"><ClipboardList aria-hidden="true" className="size-3.5" /><span>Cheat sheet</span></a>}
            {mode === "cbt" && <Clock remain={remain} deadline={deadline} paused={paused} onPause={togglePause} onExpire={submit} />}
            {mode === "cbt" && <button type="button" className="hidden min-h-9 rounded-full border border-line px-3 text-xs text-muted hover:bg-hover sm:block" onClick={() => setDialog("clock")}>Reset</button>}
          </div>
        )}
        {phase === "exam" && <button type="button" aria-expanded={palette} aria-controls="pyq-palette" aria-label={palette ? "Close palette" : "Palette"} className="min-h-9 rounded-full border border-line px-3 text-xs tabular-nums hover:bg-hover lg:hidden" onClick={() => setPalette((value) => !value)}>{palette ? "Close" : `${answered}/${scored.length} done`}</button>}
        <MoreMenu items={menu} />
      </header>
      {phase === "exam" && mode === "learn" && draw && (
        <div className={sheetQuestion ? "max-lg:hidden" : ""}><DrawToolbar label="Drawing tools" brush={questionBrush} setBrush={setBrush} onClose={() => setDraw(false)} /></div>
      )}
      {phase === "review" ? (
        <Review paper={paper} rows={grades} earned={earned} max={max} total={scored.length} filter={filter} setFilter={setFilter} onClose={() => { setPaused(true); setPhase("exam"); persist(false, mode, true); }} />
      ) : (
        <div className="relative flex min-h-0 flex-1">
          <div ref={page} className="min-w-0 flex-1 overflow-y-auto px-4 pt-5 sm:px-8">
            {scroll && mode === "learn" ? scored.map(block) : question && block(question)}
            {question && !scroll && (
              <div role="group" aria-label="Question actions" className="sticky bottom-0 z-[1] mx-auto max-w-3xl border-t border-line bg-canvas pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-xs sm:flex sm:flex-wrap sm:items-center sm:gap-2">
                {mode === "learn" && <PhoneTools question={question} answered={hasResponse(question, response)} revealed={!!revealed[question.questionId]} hints={hints[question.questionId] || 0} draw={draw} sheet={!!sheetQuestion}
                  onHint={() => setHints((current) => ({ ...current, [question.questionId]: (current[question.questionId] || 0) + 1 }))}
                  onCheck={() => setRevealed((current) => ({ ...current, [question.questionId]: true }))}
                  onAsk={() => setAsked((current) => ({ id: question.questionId, times: current.times + 1 }))}
                  onDraw={() => setDraw((on) => !on)} onSheet={() => setSheet((open) => open ? null : question.questionId)} />}
                <div className="flex gap-2 text-sm">
                  <button type="button" disabled={index === 0} className="min-h-11 rounded-full border border-line bg-surface px-4 enabled:hover:bg-hover disabled:opacity-50 max-sm:flex-1" onClick={() => go(-1)}>Previous</button>
                  <button type="button" aria-pressed={isMarked(response.status)} aria-label={isMarked(response.status) ? "Marked for review" : "Mark for review"} className={`grid size-11 shrink-0 place-items-center rounded-full border bg-surface sm:hidden ${isMarked(response.status) ? "border-[color:var(--review)] text-[color:var(--review)]" : "border-line"}`} onClick={() => mark(question)}><Flag aria-hidden="true" className="size-4" fill={isMarked(response.status) ? "currentColor" : "none"} /></button>
                  <button type="button" aria-label={last ? "Finish" : "Save & next"} className="min-h-11 rounded-full bg-accent px-5 text-on-accent max-sm:flex-1" onClick={next}>{last ? "Finish" : "Save & next"}{(mode === "cbt" || revealed[question.questionId]) && <EnterKey />}</button>
                </div>
                <div className="hidden gap-2 sm:flex">
                  <button type="button" aria-pressed={isMarked(response.status)} className={`min-h-11 whitespace-nowrap rounded-full border bg-surface px-3 max-sm:flex-1 ${isMarked(response.status) ? "border-[color:var(--review)] text-[color:var(--review)]" : "border-line hover:bg-hover"}`} onClick={() => mark(question)}>{isMarked(response.status) ? "Marked ✓" : "Mark for review"}</button>
                  <button type="button" aria-label="Mark for review & next" disabled={last} className="min-h-11 whitespace-nowrap rounded-full border border-line bg-surface px-3 enabled:hover:bg-hover disabled:opacity-50 max-sm:flex-1" onClick={() => mark(question, true)}>Mark & next</button>
                  <button type="button" aria-label="Clear response" disabled={!response.nat && !response.optionIds.length} className="min-h-11 rounded-full border border-line bg-surface px-3 enabled:hover:bg-hover disabled:opacity-50 max-sm:flex-1" onClick={() => clearResponse(question)}>Clear</button>
                </div>
                <span id="pyq-saved" role="status" className="min-w-0 leading-tight text-muted sm:ml-auto" />
              </div>
            )}
            {question && mode === "learn" && !scroll && (
              <div className="mx-auto max-w-3xl pb-4"><ProblemReport key={question.questionId} paper={paper} question={question} /></div>
            )}
          </div>
          {sheetQuestion && <RoughSheet key={sheetQuestion.questionId} questionId={sheetQuestion.questionId} number={sheetQuestion.paperQNumber} words={`${sheetQuestion.stemHtml} ${sheetQuestion.options.map((option) => option.html).join(" ")}`} brush={brush} setBrush={setBrush} onClose={() => setSheet(null)} />}
          {palette && <button type="button" tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-[5] bg-black/40 lg:hidden" onClick={() => setPalette(false)} />}
          {/* On a computer the sheet takes the place of the question list. */}
          <Palette beside={!sheetQuestion} open={palette} questions={scored} responses={responses} current={question?.questionId || ""} onPick={pick} onSubmit={() => setDialog("submit")} />
        </div>
      )}
      <PracticeDialog open={dialog === "submit"} title={"Submit this exam?"} onClose={() => setDialog(null)}>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          {([["Answered", answered], ["Not answered", scored.length - answered], ["Marked", marked]] as const).map(([label, count]) => (
            <div key={label} className="flex flex-col-reverse rounded-xl border border-line bg-canvas py-2"><dt className="text-xs text-muted">{label}</dt><dd className="text-xl tabular-nums">{count}</dd></div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">{answered < scored.length ? `${scored.length - answered} ${scored.length - answered === 1 ? "question has" : "questions have"} no answer yet. ` : ""}You will see your score, the answer key and solutions.</p>
        <DialogActions confirm="Submit now" cancel="Keep working" onConfirm={submit} onCancel={() => setDialog(null)} />
      </PracticeDialog>
      <PracticeDialog open={dialog === "restart"} title="Start again?" onClose={() => setDialog(null)}>
        <p className="mt-2 text-sm text-muted">This clears all your answers{/^(mix|review|week)-/.test(paperId) ? "" : ", drawings and rough sheets"} in this paper and restarts the timer. Your best score and bookmarks stay.</p>
        <DialogActions confirm="Clear and start again" cancel="Cancel" onConfirm={startAgain} onCancel={() => setDialog(null)} />
      </PracticeDialog>
      <PracticeDialog open={dialog === "clock"} title="Reset the timer?" onClose={() => setDialog(null)}>
        <p className="mt-2 text-sm text-muted">The clock goes back to {durationFor(paper.examType) / 60000} minutes. Your answers stay.</p>
        <DialogActions confirm="Reset timer" cancel="Cancel" onConfirm={() => { resetClock(); setDialog(null); }} onCancel={() => setDialog(null)} />
      </PracticeDialog>
      <PracticeDialog open={dialog === "keys"} title="Keyboard shortcuts" onClose={() => setDialog(null)}>
        <dl className="mt-3 space-y-2 text-sm">
          {[["← →", "Previous or next question"], ["Enter", mode === "learn" ? "Check the answer, then go to the next question" : "Save and go to the next question"], ["1 to 9", "Choose option A, B, C and so on"], ["M", "Mark for review"], ["B", "Bookmark"],
            ...(mode === "learn" ? [["D", "Draw on the question, on or off"], ["R", "Rough sheet"], ["Ctrl V", "Paste a picture or text on the rough sheet"], ["Ctrl Z", "Undo a drawing"], ["Ctrl ⇧ Z", "Redo a drawing"], ["Esc", "Close the sheet or stop drawing"]] : [])].map(([key, label]) => (
            <div key={key} className="flex items-center gap-3"><dt className="mono w-20 shrink-0 rounded-md border border-line bg-canvas px-2 py-0.5 text-center text-xs">{key}</dt><dd>{label}</dd></div>
          ))}
        </dl>
        <div className="mt-5 text-right"><button type="button" className="min-h-11 rounded-full border border-line px-4 text-sm hover:bg-hover" onClick={() => setDialog(null)}>Close</button></div>
      </PracticeDialog>
    </div>
  );
}

/** The learning tools with their names, within reach of a thumb. Larger screens have them beside the question. */
function PhoneTools({ question, answered, revealed, hints, draw, sheet, onHint, onCheck, onAsk, onDraw, onSheet }: {
  question: PyqQuestion; answered: boolean; revealed: boolean; hints: number; draw: boolean; sheet: boolean;
  onHint: () => void; onCheck: () => void; onAsk: () => void; onDraw: () => void; onSheet: () => void;
}) {
  const steps = question.solution.steps.filter((step) => !isNote(step)).length;
  const tool = (on = false) => `flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] leading-none disabled:opacity-40 ${on ? "bg-accent/15 text-accent" : "text-ink active:bg-hover"}`;
  return (
    <div role="group" aria-label="Learning tools" className="-mt-1.5 mb-2 grid grid-cols-5 gap-1 sm:hidden">
      <button type="button" aria-label="Hint" disabled={revealed || !steps || hints >= steps} className={tool()} onClick={onHint}><Lightbulb aria-hidden="true" className="size-4" />{hints && steps ? `Hint ${Math.min(hints, steps)}/${steps}` : "Hint"}</button>
      <button type="button" aria-label={answered ? "Check answer" : "Show answer"} disabled={revealed} className={tool(answered && !revealed)} onClick={onCheck}><Check aria-hidden="true" className="size-4" />{answered ? "Check" : "Answer"}</button>
      <button type="button" className={tool()} onClick={onAsk}><Sparkles aria-hidden="true" className="size-4" />Ask AI</button>
      <button type="button" aria-pressed={draw} className={tool(draw)} onClick={onDraw}><Pencil aria-hidden="true" className="size-4" />Draw</button>
      <button type="button" aria-pressed={sheet} aria-label="Rough sheet" className={tool(sheet)} onClick={onSheet}><NotebookPen aria-hidden="true" className="size-4" />Rough</button>
    </div>
  );
}

const PROBLEMS = [
  ["answer", "Answer key is wrong"],
  ["solution", "Solution is wrong"],
  ["question", "Question or options look broken"],
  ["other", "Something else"],
] as const;

function ProblemReport({ paper, question }: { paper: PyqPaper; question: PyqQuestion }) {
  const { client, enabled, ready, signIn, user } = useCompanion();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<(typeof PROBLEMS)[number][0]>("answer");
  const [answer, setAnswer] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const reportId = useRef<string | null>(null);
  const label = PROBLEMS.find(([id]) => id === kind)?.[1] || "";
  const wantsAnswer = kind === "answer" || kind === "solution";

  async function send() {
    if (!client || !user || !note.trim() || sending || sent) return;
    setSending(true);
    setMessage("");
    try {
      reportId.current ??= crypto.randomUUID();
      const url = new URL(window.location.href);
      const source = sourcePaperId(question.questionId);
      url.search = new URLSearchParams({ paper: source, q: question.questionId }).toString();
      url.hash = "";
      const parts = [`Question ${question.questionId}.`, `${label}.`];
      if (wantsAnswer && answer.trim()) parts.push(`Suggested answer: ${answer.trim()}.`);
      parts.push(note.trim());
      const { error } = await client.from("suggestions").insert({
        id: reportId.current,
        user_id: user.id,
        course_code: paper.code,
        kind: "correction",
        payload: {
          url: url.href,
          label: `PYQ ${label.toLowerCase()} · ${source === paper.id ? `${examLabel(paper.examType)} · ${paper.term}` : source} · Q${question.origin?.qNumber ?? question.paperQNumber}`.slice(0, 200),
          group: "PYQ practice",
          desc: parts.join(" ").slice(0, 1000),
        },
      });
      if (error && error.code !== "23505") throw error;
      setSent(true);
      setMessage("Thanks. Your report went to Moderation.");
    } catch {
      setMessage("Could not send the report. Try again when you’re online.");
    } finally { setSending(false); }
  }

  if (!ready || !enabled) return null;
  if (!user) {
    return <button type="button" onClick={signIn} className="mt-4 rounded-full border border-line px-3 py-1 text-sm">Sign in to report a wrong answer or problem</button>;
  }
  if (sent) return <p role="status" className="mt-4 text-sm text-muted">{message}</p>;
  if (!open) {
    return <button type="button" onClick={() => setOpen(true)} className="mt-4 rounded-full border border-line px-3 py-1 text-sm">Report a problem</button>;
  }
  return (
    <form className="mt-4 space-y-2.5 rounded-xl border border-line bg-hover p-3" onSubmit={(event) => { event.preventDefault(); void send(); }}>
      <fieldset>
        <legend className="text-sm font-medium">What is wrong with question {question.paperQNumber}?</legend>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PROBLEMS.map(([id, text]) => (
            <label key={id} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${kind === id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface"}`}>
              <input type="radio" name={`problem-${question.questionId}`} value={id} checked={kind === id} onChange={() => setKind(id)} className="sr-only" />
              {text}
            </label>
          ))}
        </div>
      </fieldset>
      {wantsAnswer && (
        <label className="block text-sm">
          <span className="text-muted">Correct answer, if you know it</span>
          <input value={answer} onChange={(event) => setAnswer(event.target.value)} maxLength={200} placeholder="e.g. option B, or 42.5"
            className="mt-1 block h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm" />
        </label>
      )}
      <label className="block text-sm">
        <span className="text-muted">Why? A short reason or the working helps the moderators check it.</span>
        <textarea value={note} onChange={(event) => setNote(event.target.value)} required maxLength={600} rows={3}
          className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={sending || !note.trim()} className="rounded-full bg-accent px-3 py-1 text-sm text-on-accent disabled:opacity-50">{sending ? "Sending…" : "Send report"}</button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-line px-3 py-1 text-sm">Cancel</button>
      </div>
      {message && <p role="status" className="text-xs text-muted">{message}</p>}
    </form>
  );
}

function Clock({ remain, deadline, paused, onPause, onExpire }: {
  remain: MutableRefObject<number>; deadline: MutableRefObject<number | null>; paused: boolean;
  onPause: () => void; onExpire: () => void;
}) {
  const node = useRef<HTMLSpanElement>(null);
  const expireRef = useRef(onExpire);
  expireRef.current = onExpire;
  const tick = useCallback(() => {
    const left = timeLeft(remain.current, deadline.current);
    paintClock(node.current, left);
    if (left === 0 && deadline.current !== null) expireRef.current();
  }, [deadline, remain]);
  useEffect(() => {
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [tick]);
  return (
    <span className="flex items-center gap-1.5">
      <span ref={node} aria-label="Time remaining" className={`mono text-base tabular-nums ${paused ? "opacity-50" : ""}`} />
      <button type="button" className={`min-h-9 rounded-full border px-3 text-xs ${paused ? "border-accent bg-accent/10" : "border-line hover:bg-hover"}`} onClick={() => { onPause(); tick(); }}>{paused ? "Resume" : "Pause"}</button>
    </span>
  );
}

/** Question figures open at full size, which helps with small labels on a phone. */
function Figure({ src, className, width }: { src: string; className: string; width?: number }) {
  return (
    <a href={pyqAsset(src)} target="_blank" rel="noreferrer" title="Open figure at full size" className="inline-block max-w-full cursor-zoom-in align-top">
      <img src={pyqAsset(src)} alt="Figure from the original question. Opens at full size." className={className} style={{ width }} />
    </a>
  );
}

function PositionedContent({ blocks, zoom = false }: { blocks: PyqContentBlock[]; zoom?: boolean }) {
  return (
    <span className="block space-y-2 break-words leading-6">
      {blocks.map((block, index) => block.kind === "figure" ? zoom ? <span key={block.src} className="block"><Figure src={block.src} width={block.width} className="block h-auto max-w-full rounded-md bg-white" /></span> : (
        <img key={block.src} src={pyqAsset(block.src)} alt="Figure from the original question"
          className="block h-auto max-w-full rounded-md bg-white" style={{ width: block.width }} />
      ) : (
        <span key={index} className="block">
          {block.runs.map((run) => typeof run === "string" ? run : (
            <img key={run.src} src={pyqAsset(run.src)} alt="Formula"
              className="inline-block w-auto max-w-full object-contain object-left align-middle mix-blend-multiply dark:mix-blend-screen dark:invert" style={{ height: `${run.height}em` }} />
          ))}
        </span>
      ))}
    </span>
  );
}

function EnterKey() {
  return <kbd aria-hidden="true" title="Press Enter" className="ml-2 hidden rounded border border-current px-1 font-sans text-[11px] leading-4 opacity-70 lg:inline-block">Enter</kbd>;
}

function Solution({ question }: { question: PyqQuestion }) {
  const steps = question.solution.steps.filter((step) => !isNote(step));
  const notes = question.solution.steps.filter(isNote);
  if (!question.solution.steps.length) return <p className="mt-3 text-muted">No worked solution for this question yet.</p>;
  return (
    <div className="mt-3 border-t border-line pt-3">
      <h3 className="font-sans text-sm font-semibold">Solution</h3>
      <ol className="mt-2 space-y-2.5">
        {steps.map((step, index) => (
          <li key={index} className="flex gap-2.5">
            <span aria-hidden="true" className="mono mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-hover text-[11px] text-muted">{index + 1}</span>
            <div className="min-w-0 leading-6 [overflow-wrap:anywhere]" dangerouslySetInnerHTML={{ __html: step.html || "" }} />
          </li>
        ))}
      </ol>
      {notes.map((step, index) => <div key={index} className="mt-3 rounded-lg border border-[color:var(--amber)] px-3 py-2 leading-6 [overflow-wrap:anywhere]" dangerouslySetInnerHTML={{ __html: step.html || "" }} />)}
    </div>
  );
}

const optionNames = (ids: string[] = []) => ids.map((id) => id.toUpperCase()).join(", ");

function QuestionBlock({ paper, question, response, mode, revealed, hints = 0, bookmarked = false, readOnly = false, inList = false, asked = 0, brush, drawing = false, sheetOpen = false, onChoose, onNat, onCheck, onHint, onBookmark, onSheet }: {
  paper: PyqPaper;
  question: PyqQuestion;
  response: ResponseValue;
  mode: Mode;
  revealed: boolean;
  hints?: number;
  bookmarked?: boolean;
  /** Result page: same question with the key and solution, without the controls. */
  readOnly?: boolean;
  /** Reading view shows every question, so Enter does not move between them. */
  inList?: boolean;
  asked?: number;
  brush?: Brush;
  drawing?: boolean;
  sheetOpen?: boolean;
  onSheet?: () => void;
  onChoose?: (question: PyqQuestion, optionId: string) => void;
  onNat?: (question: PyqQuestion, value: string) => void;
  onCheck?: () => void;
  onHint?: () => void;
  onBookmark?: () => void;
}) {
  const passage = paper.passages.find((item) => item.id === question.parentId);
  const grade = mode === "learn" && revealed ? gradeQuestion(question, response) : null;
  const answered = hasResponse(question, response);
  const result = useRef<HTMLDivElement>(null);
  const wasRevealed = useRef(revealed);
  useEffect(() => {
    // Bring a new result into view; it often lands below the fold.
    if (revealed && !wasRevealed.current) result.current?.scrollIntoView({ block: "nearest" });
    wasRevealed.current = revealed;
  }, [revealed]);
  const hintSteps = question.solution.steps.filter((step) => !isNote(step));
  const shownHints = Math.min(hints, hintSteps.length);
  const hintList = useRef<HTMLOListElement>(null);
  useEffect(() => { if (shownHints) hintList.current?.lastElementChild?.scrollIntoView({ block: "nearest" }); }, [shownHints]);
  const natInvalid = question.type === "nat" && response.nat.trim() !== "" && !answered;
  return (
    <article id={readOnly ? undefined : `pyq-${question.questionId}`} className={readOnly ? "" : "mx-auto max-w-3xl scroll-mt-4 pb-5"}>
      {!readOnly && (
        <div className="mb-3 flex items-center gap-x-3">
          <h2 className="shrink-0 text-xl">Question {question.paperQNumber}</h2>
          <p className="text-xs text-muted">{question.marks} {question.marks === 1 ? "mark" : "marks"} · {question.type === "nat" ? takesText(question) ? "Typed answer" : "Numerical answer" : question.type === "msq" ? "Select all that apply" : "One correct option"}</p>
          {mode === "learn" && <button type="button" aria-pressed={sheetOpen} aria-label="Rough sheet" title="Rough sheet for this question (R)" className={`${inList ? "" : "max-sm:hidden"} ml-auto inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border text-sm sm:px-3 ${sheetOpen ? "border-accent text-accent" : "border-line hover:bg-hover"}`} onClick={onSheet}><NotebookPen aria-hidden="true" className="size-4" /><span className="max-sm:hidden">Rough sheet</span></button>}
          <button type="button" aria-pressed={bookmarked} aria-label={bookmarked ? "Bookmarked" : "Bookmark"} title={bookmarked ? "Remove bookmark" : "Bookmark this question"} className={`${mode === "learn" ? inList ? "-ml-1" : "max-sm:ml-auto sm:-ml-1" : "ml-auto"} inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border text-sm sm:px-3 ${bookmarked ? "border-accent text-accent" : "border-line hover:bg-hover"}`} onClick={onBookmark}><Bookmark aria-hidden="true" className="size-4" fill={bookmarked ? "currentColor" : "none"} /><span className="max-sm:hidden">{bookmarked ? "Bookmarked" : "Bookmark"}</span></button>
        </div>
      )}
      {question.origin && !readOnly && <p className="-mt-2 mb-3 text-xs text-muted">from {question.origin.label}</p>}
      <div className="relative">
        {passage && <div data-draw-part="passage" className="mb-4 rounded-xl border border-line bg-surface p-4 text-sm leading-6" dangerouslySetInnerHTML={{ __html: passage.html || passage.stemHtml || "" }} />}
        {question.stemContent ? (
          <div data-draw-part="question"><PositionedContent zoom blocks={question.stemContent} /></div>
        ) : (
          <div data-draw-part="question">
            {question.stemHtml && <div className="leading-7" dangerouslySetInnerHTML={{ __html: question.stemHtml }} />}
            {question.stemFigures.map((src) => <Figure key={src} src={src} className="mt-3 max-w-full rounded-md bg-white p-3" />)}
          </div>
        )}
        {question.type === "nat" ? !readOnly && (
          <div data-draw-part="answer" className="mt-5">
            <label htmlFor={`nat-${question.questionId}`} className="block text-sm font-medium">{takesText(question) ? "Your answer" : "Your numerical answer"}</label>
            <input id={`nat-${question.questionId}`} value={response.nat} autoComplete="off" aria-invalid={natInvalid} aria-describedby={natInvalid ? `nat-help-${question.questionId}` : undefined}
              onChange={(event) => onNat?.(question, event.target.value)}
              placeholder={takesText(question) ? "Type it as the question asks" : "e.g. 3/4 or -1.5"} className="mt-1.5 block h-12 w-full max-w-xs border border-line bg-surface px-3 text-base" />
            {natInvalid && <p id={`nat-help-${question.questionId}`} role="status" className="mt-1.5 text-xs text-[color:var(--amber)]">Enter a number such as 12, -1.5 or 3/4. This answer won’t count yet.</p>}
          </div>
        ) : (
          <ul className="mt-5 space-y-2">
            {question.options.map((option) => {
              const on = response.optionIds.includes(option.id);
              const correct = Boolean(grade?.keyed && question.answer?.optionIds?.includes(option.id));
              const wrong = Boolean(grade?.keyed && on && !correct);
              return (
                <li key={option.id} data-draw-part={`option-${option.id}`}>
                  <button type="button" data-option="" aria-pressed={on} disabled={readOnly} onClick={() => onChoose?.(question, option.id)} className={`flex min-h-12 w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left ${correct ? "border-[color:var(--good)] bg-[color:color-mix(in_srgb,var(--good)_12%,transparent)]" : on ? "border-accent bg-accent/10" : `border-line bg-surface ${readOnly ? "" : "hover:bg-hover"}`}`}>
                    <span className={`mono grid size-6 shrink-0 place-items-center border text-xs ${question.type === "msq" ? "rounded-md" : "rounded-full"} ${on ? "border-accent bg-accent text-on-accent" : "border-line text-muted"}`}>{option.id.toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      {option.content ? <PositionedContent blocks={option.content} /> : (
                        <>
                          {option.html && <span dangerouslySetInnerHTML={{ __html: option.html }} />}
                          {option.figure && <img src={pyqAsset(option.figure)} alt={`Option ${option.id.toUpperCase()}`} className="max-w-full rounded-md bg-white p-2" />}
                        </>
                      )}
                    </span>
                    {(correct || wrong) && <span className={`flex shrink-0 items-center gap-1 text-xs font-medium leading-6 ${correct ? "text-good" : "text-accent"}`}>{correct ? <Check aria-hidden="true" className="size-4" /> : <X aria-hidden="true" className="size-4" />}{correct ? on ? "Correct" : "Correct answer" : "Your answer"}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {mode === "learn" && !readOnly && brush && <QuestionDrawing questionId={question.questionId} brush={brush} enabled={drawing} />}
      </div>
      {mode === "learn" && !readOnly && !revealed && (
        <div className={`mt-5 flex flex-wrap gap-2 ${inList ? "" : "max-sm:hidden"}`}>
          <button type="button" className={`min-h-11 rounded-full px-5 text-sm ${answered ? "bg-accent text-on-accent" : "border border-line hover:bg-hover"}`} aria-label={answered ? "Check answer" : "Show answer"} onClick={onCheck}>{answered ? "Check answer" : "Show answer"}{!inList && <EnterKey />}</button>
          <button type="button" disabled={hints > 0 && shownHints === hintSteps.length} className="min-h-11 rounded-full border border-line px-4 text-sm enabled:hover:bg-hover disabled:opacity-50" onClick={onHint}>{hints === 0 ? "Hint" : !hintSteps.length ? "No hint yet" : shownHints === hintSteps.length ? "All hints shown" : `Next hint (${shownHints} of ${hintSteps.length})`}</button>
        </div>
      )}
      {mode === "learn" && !revealed && shownHints > 0 && (
        <ol ref={hintList} aria-live="polite" className="mt-4 scroll-mb-40 space-y-3 rounded-xl border border-line bg-surface p-4 text-sm">
          {hintSteps.slice(0, shownHints).map((step, index) => (
            <li key={index} className="scroll-mb-40">
              <p className="text-xs text-muted">Hint {index + 1}</p>
              <div className="mt-0.5 leading-6 [overflow-wrap:anywhere]" dangerouslySetInnerHTML={{ __html: step.html || "" }} />
            </li>
          ))}
        </ol>
      )}
      {grade && (
        <div ref={result} role={readOnly ? undefined : "status"} className="mt-5 scroll-mt-4 scroll-mb-32 rounded-xl border border-line bg-surface p-4 text-sm">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {grade.keyed && answered && <p className={`flex items-center gap-1.5 text-base font-semibold ${grade.correct ? "text-good" : "text-accent"}`}>{grade.correct ? <Check aria-hidden="true" className="size-4" /> : <X aria-hidden="true" className="size-4" />}{grade.correct ? "Correct" : "Not correct"}</p>}
            <p>{!grade.keyed ? "This question can’t be checked automatically. Compare your answer with the solution."
              : question.answer?.value ? <>Answer: <strong>{question.answer.value}</strong>{response.nat && <span className="text-muted"> · Yours: {response.nat}</span>}</>
              : <>Answer: <strong>{optionNames(question.answer?.optionIds)}</strong></>}</p>
            {grade.keyed && <p className="text-xs text-muted sm:ml-auto">{answerKeyLabel(question.answer?.source)}{answered ? ` · ${grade.earned} / ${grade.max} marks` : ""}</p>}
          </div>
          <Solution question={question} />
        </div>
      )}
      {mode === "learn" && <AskAi key={question.questionId} asked={asked} inList={inList || readOnly} paper={paper} question={question} response={response} revealed={revealed} correct={grade?.correct} />}
    </article>
  );
}

const Palette = memo(function Palette({ open, beside, questions, responses, current, onPick, onSubmit }: {
  open: boolean;
  /** Always visible next to the question on a computer. */
  beside: boolean;
  questions: PyqQuestion[];
  responses: Record<string, ResponseValue>;
  current: string;
  onPick: (index: number) => void;
  onSubmit: () => void;
}) {
  const answered = questions.filter((question) => hasResponse(question, responses[question.questionId])).length;
  const count = (...wanted: AttemptStatus[]) => questions.filter((question) => wanted.includes((responses[question.questionId] || EMPTY).status)).length;
  return (
    <aside id="pyq-palette" className={`${open ? "flex" : "hidden"} absolute inset-y-0 right-0 z-10 w-72 max-w-full shrink-0 flex-col overflow-y-auto border-l border-line bg-surface p-4 shadow-lg ${beside ? "lg:static lg:flex lg:shadow-none" : ""}`}>
      <p className="text-sm">{answered} of {questions.length} answered</p>
      <div aria-hidden="true" className="bar-track mt-2 shrink-0"><div className="bar-fill" style={{ width: `${questions.length ? answered / questions.length * 100 : 0}%` }} /></div>
      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {questions.map((question, index) => (
          <PaletteCell key={question.questionId} n={question.paperQNumber} status={(responses[question.questionId] || EMPTY).status} current={question.questionId === current} onPick={() => onPick(index)} />
        ))}
      </div>
      <ul className="mb-4 mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted">
        {([
          ["Answered", "bg-good", count("answered")],
          ["Not answered", "bg-[color:var(--amber)]", count("not_answered")],
          ["Not visited", "border border-line bg-canvas", count("not_visited")],
          ["Marked", "bg-[color:var(--review)]", count("marked", "answered_marked")],
        ] as const).map(([label, tone, total]) => (
          <li key={label} className="flex items-center gap-1.5"><i className={`size-3 shrink-0 rounded-sm ${tone}`} />{label}<span className="ml-auto tabular-nums text-ink">{total}</span></li>
        ))}
      </ul>
      <button type="button" className="mt-auto min-h-11 shrink-0 rounded-full border border-accent text-sm font-medium text-accent hover:bg-accent/10" onClick={onSubmit}>Submit exam</button>
    </aside>
  );
});

const STATUS_LABEL: Record<AttemptStatus, string> = {
  not_visited: "not visited", not_answered: "not answered", answered: "answered", marked: "marked for review", answered_marked: "answered and marked for review",
};

const PaletteCell = memo(function PaletteCell({ n, status, current, onPick }: { n: string; status: AttemptStatus; current: boolean; onPick: () => void }) {
  const tone = status === "answered" ? "bg-good text-canvas"
    : status === "not_answered" ? "bg-[color:var(--amber)] text-canvas"
    : status === "marked" || status === "answered_marked" ? "bg-[color:var(--review)] text-canvas"
    : "border border-line bg-canvas text-muted";
  return (
    <button type="button" onClick={onPick} aria-current={current ? "true" : undefined} aria-label={`Question ${n}, ${STATUS_LABEL[status]}`} className={`relative h-11 lg:h-9 rounded-md text-xs ${tone} ${current ? "ring-2 ring-accent ring-offset-2 ring-offset-surface" : ""}`}>
      {n}{status === "answered_marked" ? " ✓" : ""}
    </button>
  );
});

function Review({ paper, rows, earned, max, total, filter, setFilter, onClose }: {
  paper: PyqPaper;
  rows: { question: PyqQuestion; grade: ReturnType<typeof gradeQuestion>; response: ResponseValue | undefined }[];
  earned: number;
  max: number;
  total: number;
  filter: string;
  setFilter: (value: string) => void;
  onClose: () => void;
}) {
  const attempted = rows.filter((row) => hasResponse(row.question, row.response)).length;
  const official = rows.filter((row) => row.grade.keyed && row.question.answer?.source === "official").length;
  const generated = rows.filter((row) => row.grade.keyed && row.question.answer?.source === "generated").length;
  const keyed = rows.filter((row) => row.grade.keyed).length;
  const outcome = (row: (typeof rows)[number]) => !hasResponse(row.question, row.response) ? "skipped"
    : !row.grade.keyed ? "unkeyed" : row.grade.correct ? "correct" : "wrong";
  const counts: Record<string, number> = { all: total, correct: 0, wrong: 0, skipped: 0, unkeyed: 0 };
  rows.forEach((row) => { counts[outcome(row)] += 1; });
  const shown = rows.filter((row) => filter === "all" || outcome(row) === filter);
  const percent = max ? Math.round((earned / max) * 100) : 0;
  const LABELS: Record<string, string> = { all: "All", correct: "Correct", wrong: "Wrong", skipped: "Skipped", unkeyed: "Not checked" };
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <section aria-label="Score" className="rounded-2xl border border-line bg-surface p-5">
          <h1 className="text-2xl">Result</h1>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3"><span className="text-4xl font-semibold tabular-nums">{earned} / {max}</span><span className="text-muted">{percent}% of marks</span></p>
          <div aria-hidden="true" className="bar-track mt-3"><div className="bar-fill" style={{ width: `${percent}%` }} /></div>
          <p className="mt-3 text-sm text-muted">{attempted} of {total} attempted{counts.correct + counts.wrong ? ` · ${Math.round(counts.correct / (counts.correct + counts.wrong) * 100)}% accuracy on checked answers` : ""}</p>
          <p className="mt-1 text-xs text-muted">{keyed} of {total} have answer keys · {official} official · {generated} generated{keyed > official + generated ? ` · ${keyed - official - generated} source unspecified` : ""}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="min-h-11 rounded-full border border-line px-4 text-sm hover:bg-hover" onClick={onClose}>Back to paper</button>
            {counts.wrong > 0 && !paper.id.startsWith("review-") && <Link href={`/practice/session/?paper=review-${paper.code.toLowerCase()}&fresh=1`} className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm text-on-accent">Practise your mistakes</Link>}
          </div>
        </section>
        {!paper.id.startsWith("week-") && attempted > 0 && <WeakWeeks code={paper.code} missed={rows.filter((row) => ["wrong", "skipped"].includes(outcome(row))).map((row) => row.question.questionId)} />}
        <div role="group" aria-label="Filter questions" className="mt-5 flex flex-wrap gap-2">
          {Object.keys(LABELS).filter((item) => item === "all" || counts[item] > 0).map((item) => (
            <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={`min-h-9 rounded-full border px-3 text-sm ${filter === item ? "border-accent bg-accent text-on-accent" : "border-line hover:bg-hover"}`}>{LABELS[item]} {counts[item]}</button>
          ))}
        </div>
        <ul className="mt-4 space-y-3">
          {shown.map((row) => <ReviewRow key={row.question.questionId} paper={paper} question={row.question} response={row.response || EMPTY} result={outcome(row)} label={LABELS[outcome(row)]} marks={row.grade.keyed ? `${row.grade.earned} / ${row.grade.max}` : ""} />)}
        </ul>
      </div>
    </div>
  );
}

/** The weeks most of the wrong and skipped answers came from. Shows nothing for a course that is not sorted into weeks. */
function WeakWeeks({ code, missed }: { code: string; missed: string[] }) {
  const [weeks, setWeeks] = useState<{ week: string; label: string; count: number }[]>([]);
  const list = missed.join(" ");
  useEffect(() => {
    let live = true;
    if (!list) { setWeeks([]); return; }
    void loadWeeks(code).then((data) => {
      if (!live || !data) return;
      const wanted = new Set(list.split(" "));
      setWeeks(Object.entries(data.weeks).map(([week, ids]) => ({ week, label: weekLabel(data, week), count: ids.filter((id) => wanted.has(id)).length }))
        .filter((item) => item.count > 0).sort((a, b) => b.count - a.count || Number(a.week) - Number(b.week)).slice(0, 3));
    });
    return () => { live = false; };
  }, [code, list]);
  if (!weeks.length) return null;
  return (
    <section aria-labelledby="pyq-weak" className="mt-4 rounded-2xl border border-line bg-surface p-5">
      <h2 id="pyq-weak" className="font-sans text-base font-semibold text-ink">Revise these weeks next</h2>
      <ul className="mt-1 divide-y divide-line">
        {weeks.map((item) => (
          <li key={item.week} className="relative flex items-center gap-3 py-3 text-sm hover:bg-hover">
            <Link href={`/practice/session/?paper=week-${code.toLowerCase()}-${item.week}`} className="min-w-0 flex-1 font-medium text-ink after:absolute after:inset-0 after:content-['']">{item.label}</Link>
            <span className="shrink-0 text-xs text-muted">{item.count} missed</span><span aria-hidden="true" className="text-accent">Practise</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReviewRow({ paper, question, response, result, label, marks }: { paper: PyqPaper; question: PyqQuestion; response: ResponseValue; result: string; label: string; marks: string }) {
  const [open, setOpen] = useState(false);
  const yours = question.type === "nat" ? response.nat : optionNames(response.optionIds);
  const answer = question.answer?.value || optionNames(question.answer?.optionIds);
  return (
    <li className="rounded-xl border border-line bg-surface text-sm">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex w-full flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl p-4 text-left hover:bg-hover">
        <span className="font-medium">Question {question.paperQNumber}</span>
        <span className={`text-xs font-medium ${result === "correct" ? "text-good" : result === "wrong" ? "text-accent" : "text-muted"}`}>{label}</span>
        <span className="ml-auto text-xs text-muted">{marks}{marks ? " · " : ""}{open ? "Hide" : "View solution"}</span>
        <span className="w-full text-muted">Yours: {yours || "none"}{answer ? ` · Correct: ${answer}` : ""}</span>
      </button>
      {open && (
        <div className="border-t border-line p-4">
          <QuestionBlock paper={paper} question={question} response={response} mode="learn" revealed readOnly />
          <ProblemReport paper={paper} question={question} />
        </div>
      )}
    </li>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CaseSensitive, ImagePlus, Minus, Plus } from "lucide-react";
import { changeDrawing, getStrokes, newId, setActiveDrawing, sheetKey, type Brush, type Point, type Stroke } from "@/lib/pyq/drawings";
import { DrawSurface, LINE_HEIGHT, TEXT_FONT } from "./draw-canvas";
import { DrawToolbar } from "./draw-toolbar";

type View = { x: number; y: number; zoom: number };
const START: View = { x: 0, y: 0, zoom: 1 };
/** Where each sheet was left, until the page is closed. */
const views = new Map<string, View>();

/** Keeps the point (x, y) on screen in place while zooming. */
function zoomAt(view: View, factor: number, x: number, y: number): View {
  const zoom = Math.min(4, Math.max(0.1, view.zoom * factor)), change = zoom / view.zoom;
  return { x: x - (x - view.x) * change, y: y - (y - view.y) * change, zoom };
}

type Editing = { id?: string; at: Point; text: string; size: number; color: string };

/** Pasted text has no width of its own, so long lines are broken between words. */
function wrap(text: string, length = 60) {
  return text.replace(/\r/g, "").replace(/\t/g, "    ").slice(0, 5000).trimEnd().split("\n").flatMap((line) => {
    const lines: string[] = [];
    let rest = line;
    while (rest.length > length) {
      const cut = rest.lastIndexOf(" ", length);
      lines.push(rest.slice(0, cut > 0 ? cut : length));
      rest = rest.slice(cut > 0 ? cut + 1 : length);
    }
    return [...lines, rest];
  }).join("\n");
}

/** Screenshots can be several megabytes; 1200 pixels is plenty to read and draw on. */
async function shrink(file: Blob) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return { src: canvas.toDataURL("image/webp", 0.88), width: canvas.width, height: canvas.height };
}

export default function RoughSheet({ questionId, number, words, brush, setBrush, onClose }: {
  questionId: string;
  number: string;
  /** Text of the question: its words are the likeliest ones on the sheet. */
  words: string;
  brush: Brush;
  setBrush: (brush: Brush) => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<View>(() => views.get(questionId) || START);
  const [space, setSpace] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const key = sheetKey(questionId);
  const [picked, setPicked] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  // Listeners below live as long as the sheet, so they read the latest values from here.
  const latest = useRef({ view, brush, editing, picked });
  latest.current = { view, brush, editing, picked };

  /** Puts something new on the sheet, ready to be moved. */
  function add(stroke: Omit<Stroke, "id">) {
    const id = newId();
    changeDrawing(key, [...getStrokes(key), { ...stroke, id }]);
    setBrush({ ...latest.current.brush, tool: "move" });
    setPicked(id);
  }
  /** Handwriting becomes typed text, on this device. One undo brings the handwriting back. */
  async function makeNeat() {
    finish();
    setProblem("");
    try {
      const [{ typeset, COMMON_WORDS }, model] = await Promise.all([import("@/lib/pyq/handwriting"), import("@/lib/pyq/handwriting-model.json")]);
      const all = getStrokes(key);
      const { used, texts } = typeset(model.default, all, new Set([...COMMON_WORDS, ...(words.replace(/<[^>]+>/g, " ").toLowerCase().match(/[a-z]{3,}/g) || [])]));
      if (!texts.length) { setProblem("No handwriting found to make neat."); return; }
      const gone = new Set(used);
      changeDrawing(key, [...all.filter((stroke) => !gone.has(stroke.id)), ...texts.map((text) => ({ ...text, id: newId() }))]);
      setPicked(null);
      setProblem("Done. Something wrong? Use the T tool to correct it, or undo.");
    } catch { setProblem("This did not work. Check your connection and try again."); }
  }
  /** Where the mouse is, or the middle of the sheet. */
  function target(): Point {
    const box = area.current!.getBoundingClientRect(), now = latest.current.view;
    const at = pointer.current || { x: box.width / 2, y: box.height / 2 };
    return [(at.x - now.x) / now.zoom, (at.y - now.y) / now.zoom];
  }
  async function addPicture(file: Blob) {
    setProblem("");
    try {
      const picture = await shrink(file);
      const room = area.current!.getBoundingClientRect(), zoom = latest.current.view.zoom;
      const scale = Math.min(1, room.width * 0.7 / zoom / picture.width, room.height * 0.7 / zoom / picture.height);
      const width = Math.round(picture.width * scale), height = Math.round(picture.height * scale);
      pointer.current = null;
      const [x, y] = target();
      const left = Math.round(x - width / 2), top = Math.round(y - height / 2);
      add({ tool: "image", color: "", size: 0, src: picture.src, points: [[left, top], [left + width, top + height]] });
    } catch { setProblem("This picture could not be opened."); }
  }
  /** Saves what was typed. Empty text is dropped, and clearing old text deletes it. */
  const finish = useCallback(() => {
    const now = latest.current.editing;
    if (!now) return;
    latest.current.editing = null;
    setEditing(null);
    const text = now.text.trimEnd(), all = getStrokes(key), old = all.find((stroke) => stroke.id === now.id);
    if (old ? old.text === text : !text) return;
    if (old) changeDrawing(key, text ? all.map((stroke) => (stroke === old ? { ...old, text } : stroke)) : all.filter((stroke) => stroke !== old));
    else changeDrawing(key, [...all, { id: newId(), tool: "text", color: now.color, size: now.size, points: [now.at], text }]);
  }, [key]);
  function startText(at: Point, old: Stroke | null) {
    finish();
    const size = brush.size > 4 ? 28 : 18;
    // Phones only open the keyboard when the field gets focus inside the tap itself.
    flushSync(() => setEditing(old ? { id: old.id, at: old.points[0], text: old.text || "", size: old.size, color: old.color }
      : { at: [at[0], Math.round(at[1] - size * 0.7)], text: "", size, color: brush.color }));
    input.current?.focus();
  }
  useEffect(() => finish, [finish]);

  useEffect(() => {
    const busy = (event: Event) => {
      const node = event.target as HTMLElement;
      return !!node.closest?.("input, textarea, [contenteditable=true], dialog");
    };
    const paste = (event: ClipboardEvent) => {
      const own = event.target === input.current;
      if (busy(event) && !own) return;
      const file = [...(event.clipboardData?.items || [])].find((item) => item.type.startsWith("image/"))?.getAsFile();
      const text = event.clipboardData?.getData("text/plain") || "";
      // Office copies text together with a picture of it; the text is what was meant.
      if (file && !text.trim()) { event.preventDefault(); finish(); void addPicture(file); return; }
      if (own || !text.trim()) return;
      event.preventDefault();
      const { brush: used } = latest.current;
      const at = target();
      add({ tool: "text", color: used.color, size: used.size > 4 ? 28 : 18, points: [[Math.round(at[0]), Math.round(at[1])]], text: wrap(text) });
    };
    const remove = (event: KeyboardEvent) => {
      const id = latest.current.picked;
      if ((event.key !== "Delete" && event.key !== "Backspace") || !id || latest.current.brush.tool !== "move" || busy(event)) return;
      event.preventDefault();
      changeDrawing(key, getStrokes(key).filter((stroke) => stroke.id !== id));
      setPicked(null);
    };
    window.addEventListener("paste", paste);
    window.addEventListener("keydown", remove);
    return () => { window.removeEventListener("paste", paste); window.removeEventListener("keydown", remove); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- everything that changes is read from `latest`
  }, [key]);

  useEffect(() => { views.set(questionId, view); }, [questionId, view]);
  useEffect(() => { setActiveDrawing(key); }, [key]);

  useEffect(() => {
    // Space + drag moves the sheet. In a field or on a button, Space keeps its own job.
    const press = (event: KeyboardEvent) => {
      if (event.key !== " " || (event.target as HTMLElement).closest?.("input, textarea, button, a, [role=menu], dialog")) return;
      event.preventDefault();
      setSpace(event.type === "keydown");
    };
    const release = (event: KeyboardEvent) => { if (event.key === " ") setSpace(false); };
    const blur = () => setSpace(false);
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", blur);
    return () => { window.removeEventListener("keydown", press); window.removeEventListener("keyup", release); window.removeEventListener("blur", blur); };
  }, []);

  useEffect(() => {
    const node = area.current;
    if (!node) return;
    // React listens passively, but Ctrl + wheel must not zoom the whole page.
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const box = node.getBoundingClientRect();
      const step = event.deltaMode === 1 ? 16 : 1;
      if (event.ctrlKey || event.metaKey) setView((now) => zoomAt(now, Math.exp(-Math.max(-60, Math.min(60, event.deltaY * step)) / 300), event.clientX - box.left, event.clientY - box.top));
      else setView((now) => ({ ...now, x: now.x - (event.shiftKey ? event.deltaY : event.deltaX) * step, y: now.y - (event.shiftKey ? 0 : event.deltaY) * step }));
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => node.removeEventListener("wheel", wheel);
  }, []);

  const zoomButton = useCallback((factor: number) => {
    const box = area.current?.getBoundingClientRect();
    if (box) setView((now) => zoomAt(now, factor, box.width / 2, box.height / 2));
  }, []);
  const frame = { x: view.x, y: view.y, scale: view.zoom };

  return (
    <section aria-label={`Rough sheet for question ${number}`} className="z-[3] flex min-w-0 flex-col border-line max-lg:absolute max-lg:inset-0 lg:w-1/2 lg:shrink-0 lg:border-l">
      <DrawToolbar label="Rough sheet" shapes docKey={key} brush={brush} setBrush={setBrush} onClose={onClose}>
        <button type="button" title="Make handwriting neat: turns what you wrote into typed text" className="inline-flex h-10 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs hover:bg-hover" onClick={() => void makeNeat()}><CaseSensitive aria-hidden="true" className="size-5" />Make neat</button>
        <label title="Add a picture (or paste one with Ctrl+V)" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full focus-within:outline focus-within:outline-2 focus-within:outline-accent hover:bg-hover">
          <ImagePlus aria-hidden="true" className="size-4" />
          <input type="file" accept="image/*" aria-label="Add a picture" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void addPicture(file); }} />
        </label>
        <span className="mx-1 flex items-center rounded-full border border-line text-xs">
          <button type="button" aria-label="Zoom out" title="Zoom out" className="grid size-9 place-items-center rounded-full hover:bg-hover" onClick={() => zoomButton(1 / 1.25)}><Minus aria-hidden="true" className="size-4" /></button>
          <button type="button" aria-label="Reset zoom" title="Back to the start at 100%" className="min-h-9 w-12 tabular-nums hover:bg-hover" onClick={() => setView(START)}>{Math.round(view.zoom * 100)}%</button>
          <button type="button" aria-label="Zoom in" title="Zoom in" className="grid size-9 place-items-center rounded-full hover:bg-hover" onClick={() => zoomButton(1.25)}><Plus aria-hidden="true" className="size-4" /></button>
        </span>
      </DrawToolbar>
      <div ref={area} className="relative min-h-0 flex-1 overflow-hidden bg-white" style={{ color: "#1e1e1e" }}
        onPointerMove={(event) => { const box = event.currentTarget.getBoundingClientRect(); pointer.current = { x: event.clientX - box.left, y: event.clientY - box.top }; }} onPointerLeave={() => { pointer.current = null; }}>
        <DrawSurface docKey={key} brush={brush} enabled panning={space} picked={picked} onPick={setPicked} onText={startText} hiddenId={editing?.id} frameAt={() => frame} frameOf={() => frame}
          onMove={(dx, dy, zoom, x, y) => setView((now) => { const moved = { ...now, x: now.x + dx, y: now.y + dy }; return zoom === 1 ? moved : zoomAt(moved, zoom, x, y); })}
          className="absolute inset-0 size-full" />
        {editing && (
          <textarea ref={input} aria-label="Text on the sheet" value={editing.text} spellCheck={false} wrap="off" rows={editing.text.split("\n").length}
            onChange={(event) => setEditing({ ...editing, text: event.target.value })} onBlur={finish}
            onKeyDown={(event) => { if (event.key === "Escape" || event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.stopPropagation(); finish(); } }}
            className="absolute resize-none overflow-hidden whitespace-pre border-0 bg-transparent p-0 outline-dashed outline-1 outline-offset-4 outline-blue-500"
            style={{ left: view.x + editing.at[0] * view.zoom, top: view.y + editing.at[1] * view.zoom, color: editing.color, fontFamily: TEXT_FONT, fontSize: editing.size * view.zoom, lineHeight: LINE_HEIGHT, minWidth: 40, width: `${Math.max(4, ...editing.text.split("\n").map((line) => line.length + 2))}ch` }} />
        )}
        <p role="status" className="pointer-events-none absolute bottom-2 left-3 select-none text-xs text-neutral-500">{problem || <>Question {number}<span className="max-lg:hidden"> · Ctrl + V to paste a picture or text, Ctrl + scroll to zoom, Space + drag to move</span></>}</p>
      </div>
    </section>
  );
}

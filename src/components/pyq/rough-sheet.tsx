"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { setActiveDrawing, sheetKey, type Brush } from "@/lib/pyq/drawings";
import { DrawSurface } from "./draw-canvas";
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

export default function RoughSheet({ questionId, number, brush, setBrush, onClose }: {
  questionId: string;
  number: string;
  brush: Brush;
  setBrush: (brush: Brush) => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<View>(() => views.get(questionId) || START);
  const [space, setSpace] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const key = sheetKey(questionId);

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
        <span className="mx-1 flex items-center rounded-full border border-line text-xs">
          <button type="button" aria-label="Zoom out" title="Zoom out" className="grid size-9 place-items-center rounded-full hover:bg-hover" onClick={() => zoomButton(1 / 1.25)}><Minus aria-hidden="true" className="size-4" /></button>
          <button type="button" aria-label="Reset zoom" title="Back to the start at 100%" className="min-h-9 w-12 tabular-nums hover:bg-hover" onClick={() => setView(START)}>{Math.round(view.zoom * 100)}%</button>
          <button type="button" aria-label="Zoom in" title="Zoom in" className="grid size-9 place-items-center rounded-full hover:bg-hover" onClick={() => zoomButton(1.25)}><Plus aria-hidden="true" className="size-4" /></button>
        </span>
      </DrawToolbar>
      <div ref={area} className="relative min-h-0 flex-1 overflow-hidden bg-white" style={{ color: "#1e1e1e" }}>
        <DrawSurface docKey={key} brush={brush} enabled panning={space} frameAt={() => frame} frameOf={() => frame}
          onMove={(dx, dy, zoom, x, y) => setView((now) => { const moved = { ...now, x: now.x + dx, y: now.y + dy }; return zoom === 1 ? moved : zoomAt(moved, zoom, x, y); })}
          className="absolute inset-0 size-full" />
        <p className="pointer-events-none absolute bottom-2 left-3 select-none text-xs text-neutral-500">Question {number}<span className="max-lg:hidden"> · Ctrl + scroll to zoom, Space + drag to move</span></p>
      </div>
    </section>
  );
}

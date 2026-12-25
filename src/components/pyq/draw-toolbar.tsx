"use client";

import { ArrowUpRight, Circle, Eraser, Minus, Pencil, Redo2, Sparkles, Square, Trash2, Undo2, X } from "lucide-react";
import { clearDrawing, redoDrawing, undoDrawing, useDrawingState, type Brush, type DrawTool } from "@/lib/pyq/drawings";

/** "currentColor" is black on the white sheet and follows the text colour on a question, so it works in dark mode. */
const COLORS = [["currentColor", "Black"], ["#e5484d", "Red"], ["#3b82f6", "Blue"], ["#2f9e44", "Green"], ["#f08c00", "Orange"]] as const;
const TOOLS: [DrawTool, string, typeof Pencil][] = [["pen", "Pen", Pencil], ["fade", "Disappearing ink", Sparkles], ["eraser", "Eraser", Eraser]];
const SHAPES: [DrawTool, string, typeof Pencil][] = [["line", "Line", Minus], ["arrow", "Arrow", ArrowUpRight], ["rect", "Rectangle", Square], ["ellipse", "Circle", Circle]];
const SIZES = [[2.5, "Thin"], [6, "Thick"]] as const;

/** Without `docKey` undo, redo and clear act on the drawing used last. */
export function DrawToolbar({ brush, setBrush, shapes = false, docKey, label, onClose, children }: {
  brush: Brush;
  setBrush: (brush: Brush) => void;
  shapes?: boolean;
  docKey?: string;
  label: string;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const { canUndo, canRedo, hasStrokes, unsaved } = useDrawingState(docKey);
  const button = (on = false) => `grid size-10 shrink-0 place-items-center rounded-full border disabled:opacity-40 ${on ? "border-accent bg-accent text-on-accent" : "border-transparent enabled:hover:bg-hover"}`;
  const rule = <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-line" />;
  return (
    <div role="toolbar" aria-label={label} className="flex shrink-0 flex-wrap items-center gap-x-0.5 border-b border-line bg-surface px-2 py-1 text-ink">
      {[...TOOLS, ...(shapes ? SHAPES : [])].map(([tool, name, Icon]) => (
        <button key={tool} type="button" aria-label={name} title={name} aria-pressed={brush.tool === tool} className={button(brush.tool === tool)} onClick={() => setBrush({ ...brush, tool })}><Icon aria-hidden="true" className="size-4" /></button>
      ))}
      {rule}
      {COLORS.map(([color, name]) => (
        <button key={color} type="button" aria-label={`${name} colour`} title={name} aria-pressed={brush.color === color} className={`grid size-10 shrink-0 place-items-center rounded-full border sm:size-9 ${brush.color === color ? "border-ink" : "border-transparent hover:bg-hover"}`}
          // Picking a colour while the eraser is on means the student wants to draw again.
          onClick={() => setBrush({ ...brush, color, tool: brush.tool === "eraser" ? "pen" : brush.tool })}><span className="size-5 rounded-full border border-black/10" style={{ background: shapes && color === "currentColor" ? "#1e1e1e" : color }} /></button>
      ))}
      {rule}
      {SIZES.map(([size, name]) => (
        <button key={size} type="button" aria-label={`${name} line`} title={name} aria-pressed={brush.size === size} className={`grid size-10 shrink-0 place-items-center rounded-full border sm:size-9 ${brush.size === size ? "border-ink" : "border-transparent hover:bg-hover"}`} onClick={() => setBrush({ ...brush, size })}><span className="rounded-full bg-current" style={{ width: size * 1.6 + 2, height: size * 1.6 + 2 }} /></button>
      ))}
      {rule}
      <button type="button" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!canUndo} className={button()} onClick={() => undoDrawing(docKey)}><Undo2 aria-hidden="true" className="size-4" /></button>
      <button type="button" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" disabled={!canRedo} className={button()} onClick={() => redoDrawing(docKey)}><Redo2 aria-hidden="true" className="size-4" /></button>
      <button type="button" aria-label="Clear drawing" title="Clear all (undo brings it back)" disabled={!hasStrokes} className={button()} onClick={() => clearDrawing(docKey)}><Trash2 aria-hidden="true" className="size-4" /></button>
      {children}
      {unsaved && <span role="status" className="px-2 text-xs text-muted">Drawings can’t be saved in this browser.</span>}
      <button type="button" aria-label={`Close ${label.toLowerCase()}`} title="Close (Esc)" className={`${button()} ml-auto`} onClick={onClose}><X aria-hidden="true" className="size-4" /></button>
    </div>
  );
}

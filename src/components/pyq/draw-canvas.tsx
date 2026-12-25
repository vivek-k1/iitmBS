"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { changeDrawing, getStrokes, newId, previewDrawing, questionKey, setActiveDrawing, useStrokes, type Brush, type Point, type Stroke } from "@/lib/pyq/drawings";

import { arrowFrom, recognise, soften } from "@/lib/pyq/smart-ink";

/** Where a drawing's own coordinates sit inside the svg. */
type Frame = { x: number; y: number; scale: number; part?: string; width?: number };
type Ink = Pick<Stroke, "points" | "size"> & { tool: Stroke["tool"] };

const round = (value: number) => Math.round(value * 10) / 10;
const isShape = (tool: string) => ["line", "arrow", "rect", "ellipse"].includes(tool);

export const TEXT_FONT = "ui-sans-serif, system-ui, sans-serif";
export const LINE_HEIGHT = 1.35;
let ruler: CanvasRenderingContext2D | null = null;
type Box = { x: number; y: number; width: number; height: number };
/** Room one thing takes on the sheet, in its own coordinates. */
function boxOf(stroke: Stroke): Box {
  if (stroke.tool === "text") {
    ruler ??= document.createElement("canvas").getContext("2d");
    if (ruler) ruler.font = `${stroke.size}px ${TEXT_FONT}`;
    const lines = (stroke.text || "").split("\n");
    return { x: stroke.points[0][0], y: stroke.points[0][1], width: Math.max(stroke.size / 2, ...lines.map((line) => ruler?.measureText(line).width || 0)), height: lines.length * stroke.size * LINE_HEIGHT };
  }
  const xs = stroke.points.map(([x]) => x), ys = stroke.points.map(([, y]) => y);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}
const inside = ({ x, y, width, height }: Box, [px, py]: Point, by = 0) => px >= x - by && px <= x + width + by && py >= y - by && py <= y + height + by;
const solid = (stroke: Stroke) => stroke.tool === "text" || stroke.tool === "image";

export function inkPath({ tool, points, size }: Ink) {
  if (!points.length) return "";
  const [[x, y]] = points;
  const [ex, ey] = points[points.length - 1];
  if (tool === "line") return `M${x} ${y}L${ex} ${ey}`;
  if (tool === "arrow") {
    const angle = Math.atan2(ey - y, ex - x);
    const head = Math.min(10 + size * 2, Math.hypot(ex - x, ey - y) / 2);
    const side = (turn: number) => `${round(ex - head * Math.cos(angle + turn))} ${round(ey - head * Math.sin(angle + turn))}`;
    return `M${x} ${y}L${ex} ${ey}M${side(0.5)}L${ex} ${ey}L${side(-0.5)}`;
  }
  if (tool === "poly") return `M${points.map(([px, py]) => `${px} ${py}`).join("L")}Z`;
  if (tool === "rect") return `M${x} ${y}H${ex}V${ey}H${x}Z`;
  if (tool === "ellipse") {
    const rx = Math.abs(ex - x) / 2, ry = Math.abs(ey - y) / 2, left = Math.min(x, ex), middle = (y + ey) / 2;
    return `M${left} ${middle}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
  }
  // A dot still needs some length to be painted.
  if (points.length === 1) return `M${x} ${y}l0.01 0`;
  let path = `M${x} ${y}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [ax, ay] = points[i], [bx, by] = points[i + 1];
    path += `Q${ax} ${ay} ${round((ax + bx) / 2)} ${round((ay + by) / 2)}`;
  }
  return `${path}L${ex} ${ey}`;
}

/** The line the eraser has to touch. */
function outline({ tool, points }: Stroke): Point[] {
  const [x, y] = points[0], [ex, ey] = points[points.length - 1];
  if (tool === "poly") return [...points, points[0]];
  if (tool === "rect") return [[x, y], [ex, y], [ex, ey], [x, ey], [x, y]];
  if (tool === "ellipse") return Array.from({ length: 25 }, (_, i): Point => [
    (x + ex) / 2 + Math.cos((i / 12) * Math.PI) * (ex - x) / 2, (y + ey) / 2 + Math.sin((i / 12) * Math.PI) * (ey - y) / 2]);
  return points;
}
function touches(stroke: Stroke, [px, py]: Point, radius: number) {
  const line = outline(stroke), reach = radius + stroke.size / 2;
  return line.some(([ax, ay], i) => {
    const [bx, by] = line[i + 1] || [ax, ay];
    const dx = bx - ax, dy = by - ay, length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / length)) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy) <= reach;
  });
}

/** Shift: squares, circles, and lines in steps of 45 degrees. */
function straighten(tool: string, [x, y]: Point, [ex, ey]: Point): Point {
  const dx = ex - x, dy = ey - y;
  if (tool === "rect" || tool === "ellipse") {
    const side = Math.max(Math.abs(dx), Math.abs(dy));
    return [round(x + Math.sign(dx || 1) * side), round(y + Math.sign(dy || 1) * side)];
  }
  const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), length = Math.hypot(dx, dy);
  return [round(x + Math.cos(angle) * length), round(y + Math.sin(angle) * length)];
}

function Item({ stroke }: { stroke: Stroke }) {
  const [x, y] = stroke.points[0];
  if (stroke.tool === "image") {
    const box = boxOf(stroke);
    return <image href={stroke.src} {...box} preserveAspectRatio="none" />;
  }
  if (stroke.tool === "text") return (
    <text fill={stroke.color} fontSize={stroke.size} style={{ fontFamily: TEXT_FONT, whiteSpace: "pre" }}>
      {(stroke.text || "").split("\n").map((line, i) => <tspan key={i} x={x} y={y + stroke.size * (1.05 + i * LINE_HEIGHT)}>{line || " "}</tspan>)}
    </text>
  );
  return <InkPath ink={stroke as Ink} color={stroke.color} />;
}

function InkPath({ ink, color }: { ink: Ink; color: string }) {
  return <path d={inkPath(ink)} stroke={color} strokeWidth={ink.size} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
}

/** Disappearing ink: stays a moment after the pen lifts, then fades. Never saved, never part of undo. */
function FadingInk({ ink, color, onGone }: { ink: Ink; color: string; onGone: () => void }) {
  const node = useRef<SVGGElement>(null);
  const gone = useRef(onGone);
  gone.current = onGone;
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) node.current?.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 1200, duration: 800, fill: "forwards" });
    const timer = setTimeout(() => gone.current(), 2000);
    return () => clearTimeout(timer);
  }, []);
  return <g ref={node}><InkPath ink={ink} color={color} /></g>;
}

/**
 * Draws one set of strokes and handles pen, mouse and touch. The question overlay and the rough sheet
 * differ only in `frameAt` / `frameOf` (where strokes sit) and in what moving with two fingers does.
 */
export function DrawSurface({ docKey, brush, enabled, frameAt, frameOf, onMove, panning = false, picked = null, onPick, onText, hiddenId, className }: {
  docKey: string;
  brush: Brush;
  enabled: boolean;
  frameAt: (x: number, y: number) => Frame;
  frameOf: (stroke: { part?: string; width?: number }) => Frame | null;
  /** Two fingers, or a drag while `panning`: distance moved, zoom factor and the point between the fingers. */
  onMove: (dx: number, dy: number, zoom: number, x: number, y: number) => void;
  panning?: boolean;
  /** Rough sheet only: the thing chosen with the move tool. */
  picked?: string | null;
  onPick?: (id: string | null) => void;
  /** Rough sheet only: a click with the text tool, on empty paper or on text that is already there. */
  onText?: (at: Point, existing: Stroke | null) => void;
  /** Text being edited right now; the input shows it instead. */
  hiddenId?: string;
  className: string;
}) {
  const strokes = useStrokes(docKey);
  const [fading, setFading] = useState<{ id: string; ink: Ink; color: string; part?: string; width?: number }[]>([]);
  const svg = useRef<SVGSVGElement>(null);
  const live = useRef<SVGGElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const job = useRef<{ id: number; frame: Frame; brush: Brush; points: Point[]; before: Stroke[]; grab?: { stroke: Stroke; resize: boolean } } | null>(null);
  const penSeen = useRef(false);

  // Taken away while drawing (another question, Draw switched off): drop the unfinished stroke.
  useEffect(() => {
    const touching = pointers.current;
    return () => { job.current = null; touching.clear(); };
  }, [docKey, enabled]);

  function place(event: { clientX: number; clientY: number }) {
    const box = svg.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  function paint() {
    const now = job.current;
    const path = live.current?.firstElementChild;
    if (!live.current || !path) return;
    if (!now || ["eraser", "move", "text"].includes(now.brush.tool)) { path.setAttribute("d", ""); return; }
    const { frame, brush: used, points } = now;
    live.current.setAttribute("transform", `translate(${frame.x} ${frame.y}) scale(${frame.scale})`);
    path.setAttribute("stroke", used.color);
    path.setAttribute("stroke-width", String(used.size));
    path.setAttribute("d", inkPath({ tool: used.tool === "fade" || used.tool === "smart" ? "pen" : used.tool as Stroke["tool"], points, size: used.size }));
  }
  function erase(at: { x: number; y: number }) {
    const all = getStrokes(docKey);
    const kept = all.filter((stroke) => {
      const frame = frameOf(stroke);
      if (!frame) return true;
      const spot: Point = [(at.x - frame.x) / frame.scale, (at.y - frame.y) / frame.scale];
      // Marks are often drawn on top of a pasted picture, so the eraser leaves the picture alone.
      return stroke.tool === "image" || !(stroke.tool === "text" ? inside(boxOf(stroke), spot) : touches(stroke, spot, 8 / frame.scale));
    });
    if (kept.length !== all.length) previewDrawing(docKey, kept);
  }
  function cancel() {
    if (job.current && (job.current.brush.tool === "eraser" || job.current.grab)) previewDrawing(docKey, job.current.before);
    job.current = null;
    paint();
  }

  function down(event: ReactPointerEvent<SVGSVGElement>) {
    if (!enabled || event.button > 1) return;
    event.preventDefault();
    // Clicking the drawing should also leave a text field, so shortcuts work again.
    (document.activeElement as HTMLElement | null)?.blur();
    event.currentTarget.setPointerCapture(event.pointerId);
    const at = place(event);
    if (event.pointerType === "pen") penSeen.current = true;
    pointers.current.set(event.pointerId, at);
    // Two fingers move the page. With a stylus around, one finger does too, so a resting palm never draws.
    const moves = panning || event.button === 1 || pointers.current.size > 1 || (event.pointerType === "touch" && penSeen.current);
    if (moves) { if (event.pointerType !== "touch" || job.current?.id !== event.pointerId) cancel(); return; }
    setActiveDrawing(docKey);
    const frame = frameAt(at.x, at.y);
    if (brush.tool === "move") {
      const spot: Point = [(at.x - frame.x) / frame.scale, (at.y - frame.y) / frame.scale], all = getStrokes(docKey);
      const chosen = all.find((stroke) => stroke.id === picked);
      const box = chosen && boxOf(chosen);
      const resize = !!chosen && !!box && solid(chosen) && Math.hypot(spot[0] - box.x - box.width, spot[1] - box.y - box.height) * frame.scale <= 16;
      const stroke = resize ? chosen : [...all].reverse().find((item) => (solid(item) ? inside(boxOf(item), spot, 4 / frame.scale) : touches(item, spot, 8 / frame.scale)));
      onPick?.(stroke?.id ?? null);
      // Dragging empty paper moves the sheet, like Space + drag.
      if (stroke) job.current = { id: event.pointerId, frame, brush, before: all, points: [spot], grab: { stroke, resize } };
      return;
    }
    job.current = { id: event.pointerId, frame, brush, before: getStrokes(docKey), points: [[round((at.x - frame.x) / frame.scale), round((at.y - frame.y) / frame.scale)]] };
    if (brush.tool === "eraser") erase(at); else paint();
  }
  function move(event: ReactPointerEvent<SVGSVGElement>) {
    const last = pointers.current.get(event.pointerId);
    if (!last) return;
    const at = place(event);
    const now = job.current;
    if (!now) {
      const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1];
      pointers.current.set(event.pointerId, at);
      if (!other) { onMove(at.x - last.x, at.y - last.y, 1, at.x, at.y); return; }
      const before = Math.hypot(last.x - other.x, last.y - other.y), after = Math.hypot(at.x - other.x, at.y - other.y);
      onMove((at.x - last.x) / 2, (at.y - last.y) / 2, before > 10 ? after / before : 1, (at.x + other.x) / 2, (at.y + other.y) / 2);
      return;
    }
    if (now.id !== event.pointerId) return;
    pointers.current.set(event.pointerId, at);
    if (now.brush.tool === "text") return;
    if (now.grab) {
      const { stroke, resize } = now.grab, [sx, sy] = now.points[0];
      const x = (at.x - now.frame.x) / now.frame.scale, y = (at.y - now.frame.y) / now.frame.scale;
      let next: Stroke;
      if (resize) {
        const box = boxOf(stroke), grow = Math.max(20 / box.width, (x - box.x) / box.width);
        next = stroke.tool === "text" ? { ...stroke, size: round(Math.max(8, Math.min(200, stroke.size * grow))) }
          : { ...stroke, points: [[box.x, box.y], [round(box.x + box.width * grow), round(box.y + box.height * grow)]] };
      } else next = { ...stroke, points: stroke.points.map(([px, py]): Point => [round(px + x - sx), round(py + y - sy)]) };
      previewDrawing(docKey, now.before.map((item) => (item.id === stroke.id ? next : item)));
      return;
    }
    const native = event.nativeEvent;
    const steps = native.getCoalescedEvents?.() || [];
    for (const step of steps.length ? steps : [native]) {
      const spot = place(step);
      if (now.brush.tool === "eraser") { erase(spot); continue; }
      let point: Point = [round((spot.x - now.frame.x) / now.frame.scale), round((spot.y - now.frame.y) / now.frame.scale)];
      if (isShape(now.brush.tool)) {
        if (event.shiftKey) point = straighten(now.brush.tool, now.points[0], point);
        now.points = [now.points[0], point];
      } else {
        const [px, py] = now.points[now.points.length - 1];
        if (Math.hypot(point[0] - px, point[1] - py) * now.frame.scale >= 1.5) now.points.push(point);
      }
    }
    paint();
  }
  function up(event: ReactPointerEvent<SVGSVGElement>) {
    pointers.current.delete(event.pointerId);
    const now = job.current;
    if (!now || now.id !== event.pointerId) return;
    if (event.type === "pointercancel") { cancel(); return; }
    job.current = null;
    paint();
    const { tool, color, size } = now.brush, { part, width } = now.frame;
    if (tool === "text") {
      const spot = now.points[0];
      onText?.(spot, [...getStrokes(docKey)].reverse().find((item) => item.tool === "text" && inside(boxOf(item), spot, 4)) || null);
      return;
    }
    if (tool === "eraser" || now.grab) {
      const kept = getStrokes(docKey);
      if (kept !== now.before) changeDrawing(docKey, kept, now.before);
      return;
    }
    const id = newId();
    if (tool === "fade") { setFading((list) => [...list, { id, ink: { tool: "pen", points: now.points, size }, color, part, width }]); return; }
    // A click with a shape tool draws nothing.
    if (isShape(tool) && now.points.length < 2) return;
    const all = getStrokes(docKey), ink = isShape(tool) ? now.points : soften(now.points);
    const drawn: Stroke = { id, tool: tool === "smart" ? "pen" : tool as Stroke["tool"], color, size, points: ink, ...(part && { part, width }) };
    changeDrawing(docKey, [...all, drawn]);
    if (tool !== "smart") return;
    // The neat shape is a step of its own, so one undo brings back what was drawn by hand.
    const last = all[all.length - 1], arrow = last && last.part === part ? arrowFrom(last, now.points, now.frame.scale) : null;
    const shape = arrow ? null : recognise(now.points, now.frame.scale);
    if (arrow) changeDrawing(docKey, [...all.slice(0, -1), arrow]);
    else if (shape) changeDrawing(docKey, [...all, { ...drawn, ...shape }]);
  }

  const chosen = brush.tool === "move" ? strokes.find((stroke) => stroke.id === picked) : undefined;
  const group = (item: { id: string; part?: string; width?: number }, child: React.ReactNode) => {
    const frame = frameOf(item);
    return frame && <g key={item.id} transform={`translate(${frame.x} ${frame.y}) scale(${frame.scale})`}>{child}</g>;
  };
  return (
    <svg ref={svg} aria-hidden="true" data-draw-surface="" className={className}
      style={{ touchAction: enabled ? "none" : undefined, pointerEvents: enabled ? "auto" : "none", cursor: panning ? "grab" : brush.tool === "move" ? "default" : brush.tool === "text" ? "text" : "crosshair" }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {strokes.map((stroke) => stroke.id !== hiddenId && group(stroke, <Item stroke={stroke} />))}
      {chosen && group(chosen, <Outline stroke={chosen} scale={frameOf(chosen)?.scale || 1} />)}
      {fading.map((item) => group(item, <FadingInk ink={item.ink} color={item.color} onGone={() => setFading((list) => list.filter((other) => other.id !== item.id))} />))}
      <g ref={live}><path fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
    </svg>
  );
}

/** Frame around the chosen thing; text and pictures also get a corner to pull. */
function Outline({ stroke, scale }: { stroke: Stroke; scale: number }) {
  const { x, y, width, height } = boxOf(stroke), gap = 4 / scale;
  return (
    <g data-picked="" stroke="#3b82f6" strokeWidth={1.5 / scale} fill="none">
      <rect x={x - gap} y={y - gap} width={width + gap * 2} height={height + gap * 2} strokeDasharray={`${5 / scale} ${4 / scale}`} />
      {solid(stroke) && <circle cx={x + width} cy={y + height} r={7 / scale} fill="#fff" style={{ cursor: "nwse-resize" }} />}
    </g>
  );
}

/** Drawing over a question. Strokes belong to the part under the pen (`data-draw-part`), so they move with it. */
export default function QuestionDrawing({ questionId, brush, enabled }: { questionId: string; brush: Brush; enabled: boolean }) {
  const holder = useRef<HTMLSpanElement>(null);
  const [parts, setParts] = useState<Record<string, { x: number; y: number; width: number; height: number }>>({});

  useLayoutEffect(() => {
    const root = holder.current?.parentElement;
    if (!root) return;
    const nodes = [...root.querySelectorAll<HTMLElement>("[data-draw-part]")];
    const measure = () => {
      const base = holder.current?.getBoundingClientRect();
      if (!base) return;
      setParts(Object.fromEntries(nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return [node.dataset.drawPart!, { x: box.left - base.left, y: box.top - base.top, width: box.width, height: box.height }];
      })));
    };
    measure();
    const watch = new ResizeObserver(measure);
    [root, ...nodes].forEach((node) => watch.observe(node));
    return () => watch.disconnect();
  }, [questionId]);

  function frameAt(_: number, y: number): Frame {
    const away = (box: { y: number; height: number }) => Math.max(box.y - y, y - box.y - box.height, 0);
    const [part, box] = Object.entries(parts).sort((a, b) => away(a[1]) - away(b[1]))[0] || [];
    return box ? { part, x: box.x, y: box.y, width: Math.round(box.width), scale: 1 } : { x: 0, y: 0, scale: 1 };
  }
  function frameOf({ part, width }: { part?: string; width?: number }): Frame | null {
    if (!part) return { x: 0, y: 0, scale: 1 };
    const box = parts[part];
    return box ? { x: box.x, y: box.y, scale: width ? box.width / width : 1 } : null;
  }
  return (
    <span ref={holder} className="pointer-events-none absolute -inset-x-3 -inset-y-2 z-[1] block sm:-inset-x-6">
      <DrawSurface docKey={questionKey(questionId)} brush={brush} enabled={enabled} frameAt={frameAt} frameOf={frameOf}
        onMove={(dx, dy) => { holder.current?.closest(".overflow-y-auto")?.scrollBy(-dx, -dy); }}
        className="absolute inset-0 size-full overflow-visible" />
    </span>
  );
}

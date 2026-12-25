import type { Point, Stroke } from "./drawings";

/** Turns hand-drawn lines into neat ones. Plain geometry on the device: no AI, nothing is sent anywhere. */

type Shape = { tool: Stroke["tool"]; points: Point[] };
const gap = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(bx - ax, by - ay);
const tidy = ([x, y]: Point): Point => [Math.round(x * 10) / 10, Math.round(y * 10) / 10];

/** Takes the shake out of a line but keeps its ends and its form. */
export function soften(points: Point[], rounds = 2): Point[] {
  let line = points;
  for (let round = 0; round < rounds && line.length > 4; round += 1) {
    line = line.map((point, i): Point => {
      if (!i || i === line.length - 1) return point;
      const [ax, ay] = line[i - 1], [bx, by] = line[i + 1];
      return [(ax + point[0] * 2 + bx) / 4, (ay + point[1] * 2 + by) / 4];
    });
  }
  return line.map(tidy);
}

/** The corners that matter (Ramer-Douglas-Peucker). */
function corners(points: Point[], slack: number): Point[] {
  const [a, b] = [points[0], points[points.length - 1]], length = gap(a, b);
  let far = 0, at = 0;
  points.forEach((point, i) => {
    const away = length < 1 ? gap(a, point) : Math.abs((b[0] - a[0]) * (a[1] - point[1]) - (a[0] - point[0]) * (b[1] - a[1])) / length;
    if (away > far) { far = away; at = i; }
  });
  if (far <= slack || points.length < 3) return [a, b];
  return [...corners(points.slice(0, at + 1), slack).slice(0, -1), ...corners(points.slice(at), slack)];
}

/** Nearly level or upright lines become exactly that. */
function level([a, b]: [Point, Point]): Point[] {
  const angle = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0])) * 180 / Math.PI;
  if (angle < 7 || angle > 173) { const y = (a[1] + b[1]) / 2; return [tidy([a[0], y]), tidy([b[0], y])]; }
  if (Math.abs(angle - 90) < 7) { const x = (a[0] + b[0]) / 2; return [tidy([x, a[1]]), tidy([x, b[1]])]; }
  return [tidy(a), tidy(b)];
}

function closedShape(points: Point[]): Shape | null {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const w = right - left, h = bottom - top, cx = (left + right) / 2, cy = (top + bottom) / 2, size = Math.hypot(w, h);
  if (Math.min(w, h) < size * 0.15) return null;
  /** How far the line strays on average, as a share of the size, from an ellipse and from the four sides of a box. */
  const round = points.reduce((sum, [x, y]) => sum + Math.abs(Math.hypot((x - cx) / (w / 2), (y - cy) / (h / 2)) - 1), 0) / points.length;
  const box = points.reduce((sum, [x, y]) => sum + Math.min(x - left, right - x, y - top, bottom - y), 0) / points.length / Math.min(w, h);
  // Start in the middle of a side, or the place where the pen was put down looks like a corner.
  const start = points.reduce((best, point, i) => (gap(point, [cx, cy]) > gap(points[best], [cx, cy]) ? i : best), 0);
  const ring = [...points.slice(start), ...points.slice(0, start)];
  let edge = corners([...ring, ring[0]], size * 0.07).slice(0, -1);
  // Two corners right next to each other are one corner, drawn with an overlap.
  edge = edge.filter((point, i) => gap(point, edge[(i + 1) % edge.length]) > size * 0.16);
  const area = Math.abs(edge.reduce((sum, [x, y], i) => { const [nx, ny] = edge[(i + 1) % edge.length]; return sum + x * ny - nx * y; }, 0)) / 2 / (w * h);
  if (edge.length === 3 && round > 0.14) return { tool: "poly", points: edge.map(tidy) };
  if (box < 0.055 && round > 0.1) {
    const side = Math.abs(w - h) < Math.max(w, h) * 0.12 ? (w + h) / 2 : 0;
    return { tool: "rect", points: [tidy([left, top]), tidy(side ? [left + side, top + side] : [right, bottom])] };
  }
  if (round < 0.13) {
    const side = Math.abs(w - h) < Math.max(w, h) * 0.18 ? (w + h) / 4 : 0;
    return { tool: "ellipse", points: side ? [tidy([cx - side, cy - side]), tidy([cx + side, cy + side])] : [tidy([left, top]), tidy([right, bottom])] };
  }
  // A diamond touches the middle of every side and fills half of its box.
  if (edge.length === 4 && area < 0.6) return { tool: "poly", points: [[cx, top], [right, cy], [cx, bottom], [left, cy]].map((point) => tidy(point as Point)) };
  if (edge.length === 4) return { tool: "poly", points: edge.map(tidy) };
  return null;
}

/** An arrow in one go: a long line, then a short hook or a whole head at its end. */
function hooked(points: Point[], size: number): Shape | null {
  const turn = corners(points, size * 0.045);
  if (turn.length < 3 || turn.length > 6) return null;
  const shaft = gap(turn[0], turn[1]), head = turn.slice(2);
  if (shaft < size * 0.6 || !head.every((point) => gap(point, turn[1]) < shaft * 0.45)) return null;
  const back = [turn[0][0] - turn[1][0], turn[0][1] - turn[1][1]];
  const side = [turn[2][0] - turn[1][0], turn[2][1] - turn[1][1]];
  const angle = Math.acos((back[0] * side[0] + back[1] * side[1]) / (shaft * (Math.hypot(side[0], side[1]) || 1))) * 180 / Math.PI;
  return angle > 12 && angle < 75 ? { tool: "arrow", points: level([turn[0], turn[1]]) } : null;
}

/** The shape someone meant, or null for writing and free drawing. `scale` turns drawing units into screen pixels. */
export function recognise(raw: Point[], scale = 1): Shape | null {
  if (raw.length < 3) return null;
  const points = soften(raw, 1), [a, b] = [points[0], points[points.length - 1]];
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  const size = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  // Small marks are letters and numbers, not shapes.
  if (size * scale < 48) return null;
  const length = points.reduce((sum, point, i) => sum + (i ? gap(points[i - 1], point) : 0), 0);
  if (gap(a, b) > length * 0.93 && corners(points, size * 0.06).length === 2) return { tool: "line", points: level([a, b]) };
  if (gap(a, b) < Math.max(length * 0.14, 18 / scale) && length > size * 1.8) return closedShape(points);
  return hooked(points, size);
}

/** A "V" drawn at the end of a line makes that line an arrow. */
export function arrowFrom(line: Stroke, raw: Point[], scale = 1): Stroke | null {
  if (line.tool !== "line" || raw.length < 3) return null;
  const xs = raw.map(([x]) => x), ys = raw.map(([, y]) => y);
  const size = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), [start, end] = line.points, long = gap(start, end);
  const turn = corners(soften(raw, 1), size * 0.15);
  if (turn.length !== 3 || size > long * 0.7) return null;
  const near = Math.max(16 / scale, long * 0.12);
  const [tip, tail] = gap(turn[1], end) <= near ? [end, start] : gap(turn[1], start) <= near ? [start, end] : [];
  // Both wings point back along the line.
  if (!tip || !tail || gap(turn[0], tail) >= long || gap(turn[2], tail) >= long) return null;
  return { ...line, tool: "arrow", points: [tail, tip] };
}

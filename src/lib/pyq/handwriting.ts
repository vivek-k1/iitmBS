import type { Point, Stroke } from "./drawings";

/**
 * Reads handwriting on the rough sheet and gives it back as typed text. Runs in the browser: no AI service.
 * The small network in handwriting-model.json was trained on UJIpenchars2 (Llorens et al., UCI Machine
 * Learning Repository, CC BY 4.0): letters and numbers by 60 writers.
 */

type Packed = { s: number; d: string };
export type Model = { classes: string; mean: number[]; scale: number[]; w0: Packed; b0: number[]; w1: Packed; b1: number[] };
type Box = { x0: number; y0: number; x1: number; y1: number };
type Mark = Box & { points: Point[]; id: string; order: number };
type Sign = Box & { marks: Mark[]; fixed?: string; odds?: Map<string, number> };

const GRID = 8;
const unpacked = new WeakMap<Packed, Float32Array>();
function weights(packed: Packed) {
  let list = unpacked.get(packed);
  if (!list) {
    const bytes = atob(packed.d);
    list = Float32Array.from(bytes, (char) => (((char.charCodeAt(0) + 128) & 255) - 128) * packed.s);
    unpacked.set(packed, list);
  }
  return list;
}
const boxOf = (points: Point[]): Box => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of points) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
};
const join = (boxes: Box[]): Box => ({ x0: Math.min(...boxes.map((b) => b.x0)), y0: Math.min(...boxes.map((b) => b.y0)), x1: Math.max(...boxes.map((b) => b.x1)), y1: Math.max(...boxes.map((b) => b.y1)) });
const high = (box: Box) => box.y1 - box.y0, wide = (box: Box) => box.x1 - box.x0;

/** How much ink runs in each of four directions in each cell of an 8 x 8 grid, plus form and ends. Same as in training. */
export function features(strokes: Point[][]): Float32Array {
  const lines = strokes.map((stroke) => {
    const kept = stroke.filter((point, i) => !i || point[0] !== stroke[i - 1][0] || point[1] !== stroke[i - 1][1]);
    return kept.length > 1 ? kept : [kept[0], [kept[0][0] + 1, kept[0][1] + 1] as Point];
  });
  const box = join(lines.map(boxOf)), size = Math.max(wide(box), high(box), 1), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
  const scaled = lines.map((line) => line.map(([x, y]): Point => [(x - cx) / size, (y - cy) / size]));
  const along = scaled.map((line) => { let sum = 0; return line.map(([x, y], i) => (sum += i ? Math.hypot(x - line[i - 1][0], y - line[i - 1][1]) : 0)); });
  const total = along.reduce((sum, list) => sum + list[list.length - 1], 0);
  const cells = new Float32Array(4 * GRID * GRID);
  scaled.forEach((line, k) => {
    const at = along[k], length = at[at.length - 1], count = Math.max(2, Math.floor((length / total) * 120));
    const path: Point[] = [];
    for (let i = 0, j = 0; i < count; i += 1) {
      const goal = (length * i) / (count - 1);
      while (j < at.length - 2 && at[j + 1] < goal) j += 1;
      const step = at[j + 1] - at[j], t = step ? Math.min(1, Math.max(0, (goal - at[j]) / step)) : 0;
      path.push([line[j][0] + (line[j + 1][0] - line[j][0]) * t, line[j][1] + (line[j + 1][1] - line[j][1]) * t]);
    }
    path.forEach(([x, y], i) => {
      const [ax, ay] = path[Math.max(0, i - 1)], [bx, by] = path[Math.min(count - 1, i + 1)];
      let turn = Math.atan2(by - ay, bx - ax) % Math.PI;
      if (turn < 0) turn += Math.PI;
      turn /= Math.PI / 4;
      const gx = (x + 0.5) * (GRID - 1), gy = (y + 0.5) * (GRID - 1), x0 = Math.floor(gx), y0 = Math.floor(gy), q0 = Math.floor(turn);
      for (const [dx, wx] of [[0, 1 - gx + x0], [1, gx - x0]]) for (const [dy, wy] of [[0, 1 - gy + y0], [1, gy - y0]]) for (const [dq, wq] of [[0, 1 - turn + q0], [1, turn - q0]]) {
        if (x0 + dx < GRID && y0 + dy < GRID && x0 + dx >= 0 && y0 + dy >= 0) cells[((q0 + dq) % 4) * GRID * GRID + (y0 + dy) * GRID + x0 + dx] += wx * wy * wq;
      }
    });
  });
  const ink = cells.reduce((sum, value) => sum + value, 0) || 1;
  const first = scaled[0][0], end = scaled[scaled.length - 1], last = end[end.length - 1];
  return Float32Array.from([...Array.from(cells, (value) => Math.sqrt(value / ink)), (wide(box) / size) * 0.25, (high(box) / size) * 0.25,
    first[0] * 0.25, first[1] * 0.25, last[0] * 0.25, last[1] * 0.25, Math.min(lines.length, 4) * 0.08]);
}

export function classify(model: Model, strokes: Point[][]): Map<string, number> {
  const input = features(strokes).map((value, i) => (value - model.mean[i]) * model.scale[i]);
  const w0 = weights(model.w0), w1 = weights(model.w1), hidden = model.b0.length, out = model.b1.length;
  const middle = model.b0.map((bias, h) => { let sum = bias; for (let i = 0; i < input.length; i += 1) sum += input[i] * w0[i * hidden + h]; return Math.max(0, sum); });
  const score = model.b1.map((bias, o) => { let sum = bias; for (let h = 0; h < hidden; h += 1) sum += middle[h] * w1[h * out + o]; return sum; });
  const top = Math.max(...score), exp = score.map((value) => Math.exp(value - top)), sum = exp.reduce((a, b) => a + b, 0);
  return new Map([...model.classes].map((char, i) => [char, exp[i] / sum]));
}

/* ---------- which strokes make one sign, and which signs make one line ---------- */

const overlap = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0);

function toLines(marks: Mark[], h: number): Mark[][] {
  const lines: { box: Box; marks: Mark[] }[] = [];
  const small = (mark: Mark) => high(mark) < h * 0.45;
  for (const mark of [...marks].sort((a, b) => Number(small(a)) - Number(small(b)) || a.x0 - b.x0)) {
    const middle = (mark.y0 + mark.y1) / 2;
    const fit = lines.map((line) => ({ line, by: Math.max(line.box.y0 - middle, middle - line.box.y1, 0), aside: Math.max(line.box.x0 - mark.x1, mark.x0 - line.box.x1, 0) }))
      .filter(({ line, by, aside }) => aside < h * 6 && (small(mark) ? by < h * 0.55 : overlap(mark.y0, mark.y1, line.box.y0, line.box.y1) > Math.min(high(mark), high(line.box)) * 0.45))
      .sort((a, b) => a.by - b.by || a.aside - b.aside)[0];
    if (!fit) lines.push({ box: { ...mark }, marks: [mark] });
    else {
      fit.line.marks.push(mark);
      // Dots and dashes do not stretch the line, or it would slowly swallow the next one.
      const box = join([fit.line.box, mark]);
      fit.line.box = small(mark) ? { ...fit.line.box, x0: box.x0, x1: box.x1 } : box;
    }
  }
  return lines.sort((a, b) => a.box.y0 - b.box.y0).map((line) => line.marks);
}

function toSigns(marks: Mark[], h: number): Sign[] {
  const signs: Sign[] = [];
  for (const mark of [...marks].sort((a, b) => a.x0 - b.x0)) {
    const room = Math.max(wide(mark), h * 0.12);
    const last = signs[signs.length - 1];
    const shared = last ? overlap(last.x0 - h * 0.03, last.x1 + h * 0.03, mark.x0, mark.x0 + room) : -1;
    // The dot of an "i" often lands a little to the side of its stem.
    const dotted = !!last && [[mark, last], [last, mark]].some(([dot, stem]) => Math.max(wide(dot), high(dot)) < h * 0.25 && high(stem) > h * 0.35 && dot.y1 < stem.y0 + h * 0.15)
      && Math.max(mark.x0 - last.x1, last.x0 - mark.x1) < h * 0.25;
    if (last && (dotted || shared > Math.min(room, Math.max(wide(last), h * 0.12)) * 0.4)) { last.marks.push(mark); Object.assign(last, join(last.marks)); }
    else signs.push({ ...join([mark]), marks: [mark] });
  }
  return signs;
}

const straight = (mark: Mark) => {
  const [a, b] = [mark.points[0], mark.points[mark.points.length - 1]], reach = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const path = mark.points.reduce((sum, [x, y], i) => sum + (i ? Math.hypot(x - mark.points[i - 1][0], y - mark.points[i - 1][1]) : 0), 0);
  return reach > path * 0.88;
};
/** Signs that are easier to tell from their form than with the network. */
function plainSign(sign: Sign, h: number, line: Box): string | undefined {
  const { marks } = sign, flat = marks.filter((mark) => high(mark) < Math.max(h * 0.22, wide(mark) * 0.35) && wide(mark) > h * 0.22);
  if (marks.length === 1 && Math.max(wide(sign), high(sign)) < h * 0.2) return sign.y0 > line.y0 + high(line) * 0.6 ? "." : "·";
  if (marks.length === 1 && flat.length === 1) return "-";
  if (marks.length === 2 && flat.length === 2) return "=";
  if (marks.length === 2 && flat.length === 1) {
    const up = marks.find((mark) => mark !== flat[0])!, bar = flat[0];
    const x = (up.x0 + up.x1) / 2, y = (bar.y0 + bar.y1) / 2;
    const crossed = x > bar.x0 + wide(bar) * 0.2 && x < bar.x1 - wide(bar) * 0.2 && y > up.y0 + high(up) * 0.3 && y < up.y1 - high(up) * 0.3;
    if (crossed && straight(up) && wide(up) < high(up) * 0.35 && high(up) < wide(bar) * 1.5) return "+";
  }
  if (marks.length === 1 && straight(marks[0]) && wide(sign) > high(sign) * 0.42 && high(sign) > h * 0.6) {
    const [a, b] = [marks[0].points[0], marks[0].points[marks[0].points.length - 1]];
    if ((b[0] - a[0]) * (b[1] - a[1]) < 0) return "/";
  }
  return undefined;
}
/** An upright stroke with a bar across its upper half is a "t", however the rest is curled. */
const barred = ({ marks }: Sign) => {
  if (marks.length !== 2) return false;
  const [bar, up] = high(marks[0]) < high(marks[1]) ? marks : [marks[1], marks[0]], y = (bar.y0 + bar.y1) / 2;
  return high(bar) < wide(bar) * 0.45 && wide(up) < high(up) * 0.6 && y > up.y0 + high(up) * 0.08 && y < up.y0 + high(up) * 0.52
    && bar.x0 < up.x0 + wide(up) * 0.5 && bar.x1 > up.x0 + wide(up) * 0.5 && wide(bar) > wide(up) * 0.7;
};

/* ---------- letters or numbers? ---------- */

type Kind = "digit" | "lower" | "upper" | "other";
const KINDS: Kind[] = ["digit", "lower", "upper", "other"];
const kindOf = (char: string): Kind => (/\d/.test(char) ? "digit" : /[a-z]/.test(char) ? "lower" : /[A-Z]/.test(char) ? "upper" : "other");
/** Written alike, so the neighbours and the height decide between them. */
const TWINS = ["cC", "oO0", "sS", "uU", "vV", "wW", "xX", "zZ", "kK", "pP", "1lI", "yY", "jJ"];
const twins = new Map(TWINS.flatMap((group) => [...group].map((char): [string, string] => [char, group])));
/** Cost of going from one kind to the next: "2x" and "x1" are common, "aB" is not. */
const TURN: Record<Kind, Record<Kind, number>> = {
  digit: { digit: 0, lower: 3.4, upper: 3, other: 2.2 }, lower: { digit: 3, lower: 0, upper: 4, other: 2.2 },
  upper: { digit: 2, lower: 0.8, upper: 0, other: 2.2 }, other: { digit: 0.5, lower: 0.5, upper: 1.2, other: 1.5 },
};
const AFTER: Record<Kind, number> = { digit: 0, lower: 1.4, upper: 3, other: 2.5 };
const START: Record<Kind, number> = { digit: 0, lower: 2.2, upper: 3, other: 2.5 };
/** Letters that stand next to numbers in algebra: 2x, 3n, 5k. */
const VARIABLES = "abcknxyz";
const SHORT = "acemnorsuvwxz";
/** Known to the network but hardly ever written here, and easily taken for a 4 or an a. */
const RARE = "<>@&$%!?";

function decode(signs: Sign[], tall: number, words: Set<string>): { text: string; sure: number } {
  type Path = { cost: number; text: string; sure: number };
  let paths = new Map<Kind, Path>();
  const maths = signs.some((sign) => sign.fixed), sum = signs.some((sign) => sign.fixed && "+-=/".includes(sign.fixed));
  signs.forEach((sign, i) => {
    if (sign.fixed) {
      // After "+", "=" and the like a number is likely, whatever stood before.
      const before = [...paths.values()].sort((a, b) => a.cost - b.cost)[0];
      paths = i ? new Map(KINDS.map((kind) => [kind, { cost: before.cost + AFTER[kind], text: before.text + sign.fixed, sure: before.sure + 1 }]))
        : new Map(KINDS.map((kind) => [kind, { cost: START[kind], text: sign.fixed!, sure: 1 }]));
      return;
    }
    const best = new Map<Kind, { char: string; cost: number; odds: number }>();
    for (const [char] of sign.odds!) {
      if (RARE.includes(char)) continue;
      const kind = kindOf(char), odds = [...(twins.get(char) || char)].reduce((sum, twin) => sum + (sign.odds!.get(twin) || 0), 0);
      const share = high(sign) / tall, isShort = kind === "lower" && SHORT.includes(char);
      const cost = -Math.log(odds + 1e-4) + (isShort ? (share > 0.88 ? 0.5 : 0) : share < 0.66 && kind !== "other" ? 1.6 : 0)
        + (maths && kind === "lower" ? (sum && VARIABLES.includes(char) ? -0.5 : 2) : 0);
      if (!best.has(kind) || cost < best.get(kind)!.cost) best.set(kind, { char, cost, odds });
    }
    const next = new Map<Kind, Path>();
    for (const [kind, pick] of best) {
      const from = i ? KINDS.filter((k) => paths.has(k)).map((k) => { const path = paths.get(k)!; return { ...path, cost: path.cost + (TURN[k][kind] - (k === "digit" && VARIABLES.includes(pick.char) ? 1.6 : 0)) }; }).sort((a, b) => a.cost - b.cost)[0] : { cost: START[kind], text: "", sure: 0 };
      if (from) next.set(kind, { cost: from.cost + pick.cost, text: from.text + pick.char, sure: from.sure + pick.odds });
    }
    paths = next;
  });
  const { text, sure, cost } = [...paths.values()].sort((a, b) => a.cost - b.cost)[0];
  // A known word wins when the writing fits it nearly as well: "ouspus" is "output".
  if (signs.length > 2 && !/^[\d.,+=/()·-]+$/.test(text) && signs.every((sign) => sign.odds)) {
    let best = { word: "", cost: Infinity };
    for (const word of words) {
      if (word.length !== signs.length) continue;
      const total = [...word].reduce((sum, char, i) => sum - Math.log([...(twins.get(char) || char)].reduce((add, twin) => add + (signs[i].odds!.get(twin) || 0), 0) + 4e-3), 0);
      if (total < best.cost) best = { word, cost: total };
    }
    if (best.cost < cost + signs.length * 0.9) return { text: /^[A-Z]/.test(text) && high(signs[0]) > tall * 0.85 ? best.word[0].toUpperCase() + best.word.slice(1) : best.word, sure: Math.max(0.6, sure / signs.length) };
  }
  return { text, sure: sure / signs.length };
}

/** Everyday and course words. The words of the question on screen are added to these. */
export const COMMON_WORDS = ("the and for with this that from value output input which following will not are number of is in to true false correct answer option error because then therefore step find given total sum mean median mode "
  + "average graph node edge path test case class object method function array list stack queue tree loop return print code data model price cost profit loss rate time space table row column key matrix vector probability "
  + "random variable sample event normal variance deviation score program string integer float type null state left right root leaf depth height size length max min equal more less than all any only one two three first "
  + "second last next new old high low add subtract multiply divide power log base point line area angle slope limit range domain").split(" ");

/** Points of a neat circle or line, which the pen may have made out of a large "0" or "1". */
function pointsOf(stroke: Stroke): Point[] | null {
  if (stroke.tool === "pen") return stroke.points;
  const [[x0, y0], [x1, y1]] = [stroke.points[0], stroke.points[stroke.points.length - 1]];
  if (stroke.tool === "line") return Array.from({ length: 12 }, (_, i): Point => [x0 + ((x1 - x0) * i) / 11, y0 + ((y1 - y0) * i) / 11]);
  if (stroke.tool === "ellipse") return Array.from({ length: 32 }, (_, i): Point => { const a = (i / 31) * 2 * Math.PI + Math.PI / 2; return [(x0 + x1) / 2 - (Math.cos(a) * (x1 - x0)) / 2, (y0 + y1) / 2 - (Math.sin(a) * (y1 - y0)) / 2]; });
  return null;
}
const median = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

/** `words`: likely words, such as those of the question on screen. */
export function typeset(model: Model, strokes: Stroke[], words: Set<string> = new Set()): { used: string[]; texts: Omit<Stroke, "id">[] } {
  const marks = strokes.flatMap((stroke, order): (Mark & { neat: boolean })[] => { const points = pointsOf(stroke); return points?.length ? [{ ...boxOf(points), points, id: stroke.id, order, neat: stroke.tool !== "pen" }] : []; });
  const heights = marks.filter((mark) => !mark.neat).map((mark) => Math.max(high(mark), wide(mark) * 0.6)).filter((value) => value > 4);
  const used: string[] = [], texts: Omit<Stroke, "id">[] = [];
  if (!heights.length) return { used, texts };
  // Typical letter height; dots and dashes would pull a plain median down.
  const h = median(heights.filter((value) => value > median(heights) * 0.5));
  const looks = new Map(strokes.map((stroke) => [stroke.id, stroke]));
  const written = marks.filter((mark) => Math.max(high(mark), wide(mark) * 0.5) < h * (mark.neat ? 2 : 3) && !(mark.neat && wide(mark) > h * 1.6));
  for (const line of toLines(written, h)) {
    // Neat shapes only count as writing when they stand among written signs.
    if (line.every((mark) => (mark as Mark & { neat: boolean }).neat)) continue;
    const box = join(line), signs = toSigns(line, h);
    const tall = Math.max(...signs.map(high));
    for (const sign of signs) { sign.fixed = plainSign(sign, h, box); if (!sign.fixed) sign.odds = classify(model, [...sign.marks].sort((a, b) => a.order - b.order).map((mark) => mark.points)); if (sign.odds && barred(sign)) sign.odds.set("t", Math.max(0.5, sign.odds.get("t") || 0)); }
    const parts: Sign[][][] = [[[]]];
    signs.forEach((sign, i) => {
      const gap = i ? sign.x0 - signs[i - 1].x1 : 0;
      if (gap > h * 2.8) parts.push([[]]); else if (gap > h * 0.55) parts[parts.length - 1].push([]);
      parts[parts.length - 1].at(-1)!.push(sign);
    });
    for (const part of parts) {
      const read = part.map((word) => decode(word, tall, words)), all = part.flat();
      if (read.reduce((sum, word, i) => sum + word.sure * part[i].length, 0) / all.length < 0.25) continue;
      const chars = read.flatMap((word) => [...word.text]);
      const sizes = all.flatMap((sign, i) => (sign.fixed ? [] : [high(sign) / (SHORT.includes(chars[i]) ? 0.53 : chars[i] === "j" ? 0.93 : 0.73)]));
      if (!sizes.length) continue;
      const size = Math.round(Math.max(10, Math.min(200, median(sizes))) * 10) / 10, feet = all.filter((sign, i) => !sign.fixed && !/[gjpqyQ(),;]/.test(chars[i])).map((sign) => sign.y1);
      const foot = feet.length ? median(feet) : join(all).y1 - size * 0.2, look = looks.get(all[0].marks[0].id)!;
      texts.push({ tool: "text", color: look.color, size, text: read.map((word) => word.text).join(" "), points: [[Math.round(join(all).x0), Math.round(foot - size * 1.05)]] });
      used.push(...all.flatMap((sign) => sign.marks.map((mark) => mark.id)));
    }
  }
  return { used, texts };
}

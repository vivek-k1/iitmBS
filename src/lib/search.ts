import type { SearchCourse } from "./types";
import { decodeText } from "./utils";

const STOP: Record<string, 1> = { for: 1, of: 1, and: 1, in: 1, to: 1, the: 1, with: 1, a: 1, an: 1, on: 1 };
const ALIAS: Record<string, string[]> = {
  dbms: ["database"], sql: ["database"], calculus: ["mathematics"], algebra: ["mathematics"],
  math: ["mathematics"], maths: ["mathematics"], stats: ["statistics"], stat: ["statistics"],
  ml: ["machine", "learning"], dl: ["deep", "learning"], ai: ["intelligence"], dsa: ["data", "structures"],
  os: ["operating"], cv: ["vision"], oop: ["object"], java: ["programming"], tds: ["tools"],
};

export function norm(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function dist(a: string, b: string, max: number) {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  let prev2: number[] | null = null;
  let prev: number[] = [];
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= lb; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[lb];
}

export type SearchRow = { words: string[]; compact: string; group: string; initials: string };

export function indexText(text: string, group = ""): SearchRow {
  const words = norm(text).split(" ").filter(Boolean);
  return {
    words,
    compact: words.join(""),
    group: norm(group),
    initials: words.filter((w) => !STOP[w]).map((w) => w[0]).join(""),
  };
}

function tokenMatches(token: string, row: SearchRow) {
  const n = token.length;
  if (row.compact.includes(token)) return true;
  if (n >= 4 && row.group && row.group.includes(token)) return true;
  if (n >= 2 && (n >= 3 ? row.initials.includes(token) : row.initials.startsWith(token))) return true;
  const max = /[0-9]/.test(token) ? 0 : n >= 8 ? 2 : n >= 4 ? 1 : 0;
  if (!max) return false;
  return row.words.some((word) => dist(token, word, max) <= max || (word.length > n && dist(token, word.slice(0, n), max) <= max));
}

export function matchesQuery(query: string, row: SearchRow) {
  const tokens = norm(query).split(" ").filter(Boolean);
  if (!tokens.length) return true;
  return tokens.every((token) => {
    if (tokenMatches(token, row)) return true;
    const alias = ALIAS[token];
    return !!alias && alias.every((part) => tokenMatches(part, row));
  });
}

export function lectureMatches(query: string, courses: SearchCourse[], limit = 5) {
  const hits: { href: string; title: string; label: string }[] = [];
  if (norm(query).length < 2) return hits;
  for (const course of courses) {
    for (const [number, rawTitle, slug] of course.i) {
      const title = decodeText(rawTitle);
      if (!matchesQuery(query, indexText(`${number} ${title} ${course.c} ${course.t}`))) continue;
      hits.push({ href: `/courses/${course.stem}#${slug}`, title, label: `${course.c} · ${number}` });
      if (hits.length === limit) return hits;
    }
  }
  return hits;
}

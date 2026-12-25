import type { FlatLecture, WeekBlock } from "./types";

const PLACEHOLDER = "No lecture linked yet";

export function lectureRecords(weeks: WeekBlock[] | undefined): FlatLecture[] {
  const flat: { wi: number; ii: number; n: string; t: string; week: string }[] = [];
  (weeks || []).forEach((week, wi) => {
    (week.items || []).forEach((item, ii) => {
      flat.push({ wi, ii, n: String(item.n ?? ""), t: item.t || "", week: week.w || "" });
    });
  });
  return flat.map((row, i) => {
    const seen = flat.slice(0, i).filter((g) => g.week === row.week && g.n === row.n).length;
    const key = `${row.week}|${row.n}${seen ? `#${seen}` : ""}`;
    const slug = key.toLowerCase().replace(/\s+/g, "-").replace(/\|/g, "/").replace(/#/g, "~");
    // The data holds 1.10 as 1.1. Only the shown number is repaired; the key stays, so watched marks and links keep working.
    const before = /^(\d+)\.(\d+)$/.exec(flat[i - 1]?.week === row.week ? flat[i - 1].n : "");
    const n = seen && before && /^\d+\.\d+$/.test(row.n) ? `${before[1]}.${Number(before[2]) + 1}` : row.n;
    return { ...row, n, key, slug };
  });
}

export function slugOf(key: string) {
  return key.toLowerCase().replace(/\s+/g, "-").replace(/\|/g, "/").replace(/#/g, "~");
}

export function isPlaceholder(title: string) {
  return title === PLACEHOLDER;
}

export function weekCounts(weeks: WeekBlock[] | undefined) {
  const lectures = lectureRecords(weeks);
  let watchable = 0;
  (weeks || []).forEach((week) => {
    week.items.forEach((item) => {
      if (item.v || item.dv) watchable += 1;
    });
  });
  return { lectureCount: lectures.length, watchable };
}

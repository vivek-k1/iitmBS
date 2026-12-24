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
    return { ...row, key, slug };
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

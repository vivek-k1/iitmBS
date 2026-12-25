/** Which week each past question belongs to, per course. One file per course in data/pyq/weeks. */
export type CourseWeeks = { titles: Record<string, string>; weeks: Record<string, string[]> };

export async function loadWeeks(code: string): Promise<CourseWeeks | null> {
  if (!/^[A-Z0-9]+$/.test(code)) return null;
  try {
    return (await import(`../../../data/pyq/weeks/${code}.json`)).default as CourseWeeks;
  } catch {
    return null;
  }
}

/** Only the questions whose paper is ready to practise, so the counts match what opens. */
export function readyWeeks(data: CourseWeeks, ready: Set<string>): CourseWeeks {
  const weeks = Object.entries(data.weeks).map(([week, ids]) => [week, ids.filter((id) => ready.has(id.replace(/-q\d+$/, "")))] as const);
  return { titles: data.titles, weeks: Object.fromEntries(weeks.filter(([, ids]) => ids.length)) };
}

export function weekLabel(data: CourseWeeks, week: string) {
  return data.titles[week] ? `Week ${week} (${data.titles[week]})` : `Week ${week}`;
}

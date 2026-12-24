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

export function weekLabel(data: CourseWeeks, week: string) {
  return data.titles[week] ? `Week ${week} (${data.titles[week]})` : `Week ${week}`;
}

export type DashboardImport = {
  graded: Record<string, string>;
  current: string[];
  waiting: string[];
  unmatched: string[];
};

const norm = (text: string) => text.toLowerCase().replace(/&amp;/g, " and ").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const SECTION = /^(completed|pending|current) courses$/i;
const LEVEL = /\blevel courses$/i;
const NOISE = /^(program:|reporting harassment|for any other queries|©)/i;

/** Reads the text of the IITM student dashboard (courses page). Works in the browser only. */
export function parseDashboard(text: string, titles: Record<string, string>, grades: string[]): DashboardImport {
  const byTitle = new Map<string, string>();
  Object.entries(titles).forEach(([code, title]) => byTitle.set(norm(title), code));
  const allowed = new Set(grades);
  const out: DashboardImport = { graded: {}, current: [], waiting: [], unmatched: [] };
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  let section = "";

  const find = (line: string) => {
    const words = line.split(/\s+/);
    // The dashboard adds a track label in capitals after some names, such as DATA SCIENCE.
    for (let cut = words.length; cut >= Math.max(1, words.length - 3); cut--) {
      const code = byTitle.get(norm(words.slice(0, cut).join(" ")));
      if (code) return code;
    }
    return "";
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (SECTION.test(line)) { section = line.split(/\s+/)[0].toLowerCase(); continue; }
    if (LEVEL.test(line) || NOISE.test(line) || /^grade letter:/i.test(line) || /^current course$/i.test(line)) continue;
    if (!section) continue;
    const next = lines[i + 1] || "";
    const grade = /^grade letter:\s*(\S+)/i.exec(next)?.[1]?.toUpperCase() || "";
    const isCurrent = /^current course$/i.test(next);
    if (!grade && !isCurrent) continue;
    const code = find(line);
    if (!code) { out.unmatched.push(line); continue; }
    if (isCurrent || section === "current") { out.current.push(code); continue; }
    if (allowed.has(grade)) out.graded[code] = grade;
    else out.waiting.push(code);
  }
  return out;
}

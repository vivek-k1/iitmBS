/**
 * Checks that the term data files agree and says what to update for a new term.
 * Run from the repo root: npm run term:check   (exits 1 when something needs fixing)
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata", dateStyle: "short" }).format(new Date());

const dates = read("data/dates.json");
const syllabus = read("data/term-syllabus.json");
const grading = read("data/grading.json");
const gradingDocs = fs.existsSync(path.join(root, "data/grading-docs.json")) ? read("data/grading-docs.json") : null;
const examDatesSrc = fs.readFileSync(path.join(root, "src/lib/pyq/exam-dates.ts"), "utf8");
const siteCodes = new Set(fs.readdirSync(path.join(root, "data/courses")).filter((f) => f.endsWith(".json"))
  .map((f) => read(`data/courses/${f}`)).filter((c) => c.kind !== "project").map((c) => c.code));

const problems = [];
const notes = [];
const terms = { "dates.json": dates.term, "term-syllabus.json": syllabus.term, "grading.json": grading.term };
if (new Set(Object.values(terms)).size > 1) {
  problems.push(`Term names differ: ${Object.entries(terms).map(([f, t]) => `${f} = ${t}`).join(", ")}`);
}
const term = dates.term;

const own = dates.items.filter((item) => !/^\w{3} \d{4} term: /.test(item.title));
const endTerm = own.find((item) => item.title === "End term exam");
for (const title of ["Quiz 1", "Quiz 2", "End term exam"]) {
  if (!own.some((item) => item.title === title)) problems.push(`dates.json has no "${title}" for ${term}`);
}
const lastDay = own.reduce((max, item) => ((item.end || item.date) > max ? item.end || item.date : max), "");
const next = dates.items.find((item) => /^\w{3} \d{4} term: Term start$/.test(item.title) && item.date >= (endTerm?.date || ""));
if (lastDay && lastDay < today) {
  problems.push(`${term} is over (last item ${lastDay}). Switch to ${next ? next.title.split(" term:")[0] : "the next term"}.`);
} else if (endTerm && endTerm.date < today) {
  notes.push(`${term} end term (${endTerm.date}) is past; results are still listed until ${lastDay}.`);
}
if (next && next.date <= today) problems.push(`${next.title.split(" term:")[0]} has started (${next.date}); dates.json still shows ${term}.`);

const missing = [...siteCodes].filter((code) => !syllabus.courses[code]).sort();
if (missing.length) notes.push(`Site courses not in the ${syllabus.term} circular: ${missing.join(", ")}`);
const formulaCodes = new Set(grading.levels.flatMap((level) => level.courses.map((c) => c.code)));
const noFormula = Object.keys(syllabus.courses).filter((code) => siteCodes.has(code) && !formulaCodes.has(code)).sort();
if (noFormula.length) notes.push(`Courses in the circular with no grading formula: ${noFormula.join(", ")}`);

const termKey = (() => {
  const m = /^(Jan|May|Sep) (\d{4})$/.exec(term);
  return m ? `${m[2]}T${{ Jan: 1, May: 2, Sep: 3 }[m[1]]}` : "";
})();
if (termKey && !examDatesSrc.includes(`"${termKey}"`)) problems.push(`src/lib/pyq/exam-dates.ts has no "${termKey}" entry`);
if (gradingDocs && !gradingDocs.terms.some((t) => t.term === term)) problems.push(`data/grading-docs.json has no ${term} document`);

for (const item of dates.oppe || []) {
  if (!own.some((day) => day.programmingQuiz && item.date >= day.date && item.date <= (day.end || day.date))) problems.push(`dates.json: "${item.title}" on ${item.date} is not a programming exam day of ${term}`);
}

console.log(`Term: ${term} (today ${today})`);
for (const line of notes) console.log(`  note: ${line}`);
for (const line of problems) console.log(`  FIX:  ${line}`);
if (!problems.length) console.log("  Term data is consistent.");
console.log(`
New term checklist:
  1. data/term-syllabus.json   new circular: term, courses, weeks, mode
  2. data/dates.json           term = new term; drop the "<term> term: " prefix from its items; add results and OPPE dates; "oppe" = programming exam days per course from the new grading document
  3. data/grading.json         term, source (new grading document), formulas that changed
  4. data/grading-docs.json    add the new grading document link
  5. src/lib/pyq/exam-dates.ts add the new term's quiz and end term dates
  6. npm run term:check        until it prints no FIX lines`);
process.exit(problems.length ? 1 : 0);

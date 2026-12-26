// Classifies PYQ questions into syllabus weeks (data/pyq/weeks/{CODE}.json), using the same
// Haiku model the site's own "Ask AI tutor" uses. For a course with no weeks.json yet, first
// builds a one-line title per week from data/courses/{code}.json's weeks_data (lecture titles).
// Only classifies questions not already present in an existing weeks.json, so it's safe to
// re-run after new papers are parsed.
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const DATA = path.join(ROOT, "data", "pyq");
const PUBLIC = path.join(ROOT, "public", "pyq");
const COURSES = path.join(ROOT, "data", "courses");
const WEEKS = path.join(DATA, "weeks");
const MODEL = "claude-haiku-4-5-20251001";

function loadEnvFile() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const i = trimmed.indexOf("=");
    if (i < 0) continue;
    const key = trimmed.slice(0, i).trim();
    let value = trimmed.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}
loadEnvFile();

const API_KEY = process.env.ANTHROPIC_API_KEY;
if (!API_KEY) {
  console.error("Missing ANTHROPIC_API_KEY in .env");
  process.exit(1);
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1] || fallback;
}
const onlyCourse = arg("course", "");
const concurrency = Number(arg("concurrency", 6));

function stripHtml(html) {
  return String(html || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
}

async function callHaiku(system, user, maxTokens = 20) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: MODEL, max_tokens: maxTokens, temperature: 0,
        system, messages: [{ role: "user", content: user }],
      }),
    });
    if (res.status === 429 || res.status >= 500) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`Haiku ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    return (data.content || []).map((b) => b.text || "").join("").trim();
  }
  throw new Error("Haiku: too many retries");
}

function weekTitlesFromSyllabus(code) {
  const file = path.join(COURSES, `${code.toLowerCase()}.json`);
  if (!fs.existsSync(file)) return null;
  const course = JSON.parse(fs.readFileSync(file, "utf8"));
  const weeksData = course.weeks_data;
  if (!Array.isArray(weeksData) || !weeksData.length) return null;
  // Most courses label each entry "Week N"; some (e.g. research electives) instead name the
  // entry after its topic directly, with no week number at all — use the 1-based index then,
  // and the topic name itself as the title (no Haiku call needed, it's already short).
  return weeksData.map((week, index) => {
    const n = (week.w || "").match(/\d+/)?.[0] || String(index + 1);
    const label = /week\s*\d+/i.test(week.w || "") ? null : (week.w || "").trim();
    const topics = [...new Set((week.items || []).map((item) => (item.t || "").split("|")[0].trim()).filter(Boolean))];
    return { n, label, topics: topics.slice(0, 6) };
  });
}

async function titleForWeek(code, subject, n, label, topics) {
  if (label) return label;
  if (!topics.length) return `Week ${n}`;
  const text = await callHaiku(
    "You summarize a university lecture week into a short topic title (max 8 words), for a syllabus index. Answer with only the title, no quotes, no leading 'Week N'.",
    `Course: ${subject}\nWeek ${n} lecture topics:\n- ${topics.join("\n- ")}`,
    30,
  );
  return text.replace(/^week\s*\d+[:.\-]?\s*/i, "").replace(/^["']|["']$/g, "").trim() || `Week ${n}`;
}

async function classifyQuestion(subject, weekList, stem) {
  const options = weekList.map(([n, title]) => `${n}: ${title}`).join("\n");
  const text = await callHaiku(
    `You place a past-exam question from "${subject}" into the one syllabus week it best matches. ` +
    `Answer with only the week number from this list, nothing else:\n${options}`,
    `Question:\n${stem.slice(0, 1200)}`,
    10,
  );
  const n = text.match(/\d+/)?.[0];
  return weekList.some(([wn]) => wn === n) ? n : null;
}

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}

// Parsed paper JSON lives in public/pyq/papers/ only on whichever machine last ran the PYQ
// pipeline; both sites read the same live copy from R2 at runtime, so fetch from there instead
// of assuming a local file exists.
const PYQ_DATA_URL = (process.env.NEXT_PUBLIC_PYQ_DATA_URL || "https://pub-74da35472abf4a1e9deb45bcfe4811ad.r2.dev").replace(/\/$/, "");
const paperCache = new Map();
async function loadPaper(id) {
  if (paperCache.has(id)) return paperCache.get(id);
  const local = path.join(PUBLIC, "papers", `${id}.json`);
  let data = fs.existsSync(local) ? readJson(local, null) : null;
  if (!data) {
    try {
      const res = await fetch(`${PYQ_DATA_URL}/papers/${id}.json`);
      if (res.ok) data = await res.json();
    } catch { /* ignore, treated as missing below */ }
  }
  paperCache.set(id, data);
  return data;
}

async function main() {
  const catalog = readJson(path.join(DATA, "catalog.json"), { papers: [] });
  const byCourse = new Map();
  for (const paper of catalog.papers) {
    if (paper.parseStatus !== "ok") continue;
    if (onlyCourse && paper.code !== onlyCourse) continue;
    if (!byCourse.has(paper.code)) byCourse.set(paper.code, []);
    byCourse.get(paper.code).push(paper);
  }

  fs.mkdirSync(WEEKS, { recursive: true });
  const courses = [...byCourse.keys()].sort();
  console.log(`${courses.length} courses with ok papers${onlyCourse ? ` (filtered to ${onlyCourse})` : ""}.`);

  for (const code of courses) {
    const weeksFile = path.join(WEEKS, `${code}.json`);
    let courseData = readJson(weeksFile, null);
    const subject = catalog.papers.find((p) => p.code === code)?.subject || code;

    if (!courseData) {
      const syllabus = weekTitlesFromSyllabus(code);
      if (!syllabus) { console.log(`${code}: no syllabus weeks_data, skipping (new course, nothing to build from)`); continue; }
      const titles = {};
      for (const week of syllabus) {
        titles[week.n] = await titleForWeek(code, subject, week.n, week.label, week.topics);
      }
      courseData = { titles, weeks: {} };
      fs.writeFileSync(weeksFile, JSON.stringify(courseData));
      console.log(`${code}: built ${Object.keys(titles).length} week titles from syllabus`);
    }

    const weekList = Object.entries(courseData.titles);
    if (!weekList.length) { console.log(`${code}: no week titles, skipping`); continue; }

    const already = new Set(Object.values(courseData.weeks).flat());
    const pending = [];
    for (const paper of byCourse.get(code)) {
      const parsed = await loadPaper(paper.id);
      if (!parsed) { console.log(`  ${paper.id}: paper JSON not found locally or on R2, skipping`); continue; }
      for (const q of parsed.questions || []) {
        if (q.skipFromScore) continue;
        if (already.has(q.questionId)) continue;
        pending.push({ id: q.questionId, stem: stripHtml(q.stemHtml) });
      }
    }
    if (!pending.length) { console.log(`${code}: nothing new to classify`); continue; }

    console.log(`${code}: classifying ${pending.length} new questions…`);
    let cursor = 0;
    let done = 0;
    let writeChain = Promise.resolve();
    function scheduleSave() {
      writeChain = writeChain.then(() => {
        const fresh = readJson(weeksFile, courseData);
        fresh.weeks = courseData.weeks;
        fs.writeFileSync(weeksFile, JSON.stringify(fresh));
      });
    }
    async function worker() {
      while (cursor < pending.length) {
        const item = pending[cursor++];
        if (!item.stem) continue;
        try {
          const week = await classifyQuestion(subject, weekList, item.stem);
          if (week) {
            if (!courseData.weeks[week]) courseData.weeks[week] = [];
            courseData.weeks[week].push(item.id);
          }
        } catch (error) {
          console.error(`  ${item.id}: ${error instanceof Error ? error.message : error}`);
        }
        done += 1;
        if (done % 25 === 0 || done === pending.length) {
          console.log(`  ${code}: ${done}/${pending.length}`);
          scheduleSave();
        }
      }
    }
    await Promise.all(Array.from({ length: concurrency }, worker));
    scheduleSave();
    await writeChain;
  }
  console.log("Done.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

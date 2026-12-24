/**
 * Confirms course data, lecture keys, and the static export.
 * Run from the repo root: npm run verify
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
const outDir = path.join(root, "out");
const EXTRA = ["catalog.json", "term-syllabus.json", "search-index.json"];

function read(file) {
  return fs.readFileSync(file, "utf8");
}
function readJson(file) {
  return JSON.parse(read(file));
}
function walk(dir, base = dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    if (fs.statSync(abs).isDirectory()) out.push(...walk(abs, base));
    else out.push(path.relative(base, abs).replaceAll("\\", "/"));
  }
  return out;
}
function lectureKeys(weeks) {
  const flat = [];
  for (const week of weeks || []) {
    for (const item of week.items || []) flat.push([week.w, item]);
  }
  return flat.map(([label, item], i) => {
    const n = item.n == null ? "" : String(item.n);
    const seen = flat.slice(0, i).filter(([w2, it2]) => w2 === label && String(it2.n ?? "") === n).length;
    const key = `${label}|${n}${seen ? `#${seen}` : ""}`;
    const slug = key.toLowerCase().replace(/\s+/g, "-").replaceAll("|", "/").replaceAll("#", "~");
    return { key, slug, item, label };
  });
}
function collectUrls(value, into) {
  if (typeof value === "string") {
    const found = value.match(/https?:\/\/[^\s"'<>]+/g) || [];
    found.forEach((url) => into.add(url.replace(/[),.;]+$/, "")));
    return;
  }
  if (Array.isArray(value)) value.forEach((item) => collectUrls(item, into));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => collectUrls(item, into));
}
function unescapeHtml(text) {
  return text.replaceAll("\\u0026", "&").replaceAll("\\u003c", "<").replaceAll("\\u003e", ">").replaceAll("\\/", "/").replaceAll("&amp;", "&");
}
function readTree(dir) {
  let text = "";
  if (!fs.existsSync(dir)) return text;
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    if (fs.statSync(abs).isDirectory()) text += readTree(abs);
    else if (/\.(html|txt|js|json)$/.test(name)) text += read(abs);
  }
  return text;
}

const failures = [];
function fail(message) {
  failures.push(message);
}

for (const name of EXTRA) {
  if (!fs.existsSync(path.join(dataDir, name))) fail(`missing data file: ${name}`);
}

const courses = fs.readdirSync(path.join(dataDir, "courses")).filter((name) => name.endsWith(".json")).map((name) => readJson(path.join(dataDir, "courses", name)));
const grading = readJson(path.join(dataDir, "grading.json"));
const formulas = grading.levels.flatMap((level) => level.courses.map((course) => course.formula));
if (formulas.length < 57) fail(`expected at least 57 formulas, found ${formulas.length}`);

const catalog = readJson(path.join(dataDir, "catalog.json"));
const dual = ["DA5004", "DA5005", "DA5006", "DA5007", "EE4001"];
const sectionCodes = (id) => catalog.sections.filter((section) => section.id === id).flatMap((section) => section.groups.flatMap((group) => group.codes));
for (const code of dual) {
  if (!sectionCodes("bs").includes(code) || !sectionCodes("pgd").includes(code)) fail(`${code} is not listed in both BS electives and PG`);
}

const index = readJson(path.join(dataDir, "search-index.json"));
const indexSlugs = new Map();
for (const course of index) {
  for (const item of course.i) indexSlugs.set(`${course.c}|${item[2]}`, item[1]);
}
let lectureCount = 0;
for (const course of courses) {
  for (const row of lectureKeys(course.weeks_data)) {
    lectureCount += 1;
    if (row.item.t === "No lecture linked yet") continue;
    if (!indexSlugs.has(`${course.code}|${row.slug}`)) fail(`search index missing ${course.code} ${row.slug}`);
  }
}

const lectureSource = read(path.join(root, "src", "lib", "lectures.ts"));
const appKeysOk = lectureSource.includes('const key = `${row.week}|${row.n}${seen ? `#${seen}` : ""}`;')
  && lectureSource.includes('const slug = key.toLowerCase().replace(/\\s+/g, "-").replace(/\\|/g, "/").replace(/#/g, "~");');
if (!appKeysOk) fail("src/lib/lectures.ts does not use the expected key and slug rules");

const urls = new Set();
for (const file of walk(dataDir)) {
  // Answer-key files feed PYQ generation and can include example URLs in their text.
  if (file.startsWith("pyq/keys/")) continue;
  collectUrls(read(path.join(dataDir, file)), urls);
}
const nptel = readJson(path.join(dataDir, "nptel.json"));
for (const section of nptel.sections) {
  for (const course of section.courses) {
    if (course.id) urls.add(`https://nptel.ac.in/courses/${course.id}`);
  }
}
for (const course of courses) {
  for (const tip of course.tips || []) {
    if (tip.t) urls.add(`https://discourse.onlinedegree.iitm.ac.in/t/${tip.t}`);
  }
}

let missingCourses = 0;
let missingLinks = 0;
const buildReady = fs.existsSync(path.join(outDir, "index.html"));
if (!buildReady) {
  fail("static export is missing. Run npm run build first.");
  missingCourses = courses.length;
  missingLinks = urls.size;
} else {
  const site = unescapeHtml(readTree(outDir));
  for (const course of courses) {
    const page = path.join(outDir, "courses", course.stem, "index.html");
    if (!fs.existsSync(page)) {
      missingCourses += 1;
      fail(`no page for ${course.code} (${course.stem})`);
      continue;
    }
    const html = unescapeHtml(readTree(path.join(outDir, "courses", course.stem)));
    if (!html.includes(course.code)) fail(`course page does not contain ${course.code}`);
    for (const row of lectureKeys(course.weeks_data)) {
      const id = row.item.v;
      if (id && !html.includes(id)) {
        missingLinks += 1;
        fail(`youtube id ${id} missing from ${course.code}`);
      }
    }
  }
  for (const url of urls) {
    if (!site.includes(url)) {
      missingLinks += 1;
      if (missingLinks <= 30) fail(`link missing from export: ${url}`);
    }
  }
}

const buildOk = buildReady && missingCourses === 0 && missingLinks === 0 && failures.length === 0;
console.log(`missing courses: ${missingCourses}, missing links: ${missingLinks}, build: ${buildOk ? "ok" : "fail"}`);
console.log(`courses ${courses.length}, lectures ${lectureCount}, formulas ${formulas.length}, urls ${urls.size}, app keys ${appKeysOk ? "match" : "unchecked"}`);
if (failures.length) {
  console.error(`\n${failures.length} check(s) failed:`);
  failures.slice(0, 40).forEach((item) => console.error(`- ${item}`));
  if (failures.length > 40) console.error(`- … ${failures.length - 40} more`);
  process.exit(1);
}

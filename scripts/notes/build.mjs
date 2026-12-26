/**
 * Build the interactive notes: notes/<slug>/ (content) + notes/_engine/ (shared) -> public/notes/<slug>/ (pages, gitignored).
 * Runs before `next dev` and `next build`. A set is skipped when neither its content nor the engine has changed.
 */
import { spawnSync } from "child_process";
import crypto from "crypto";
import fs from "fs";
import { createRequire } from "module";
import path from "path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "notes");
const ENGINE = path.join(SRC, "_engine");
const OUT = path.join(ROOT, "public", "notes");
const REPORT = "https://docs.google.com/forms/d/e/1FAIpQLSdX2H4IgPnHLTVCncz1sYagxH-wsTl_axfAa_Iz6HI0giW_1g/viewform";
const require = createRequire(import.meta.url);

/** The bar of the course page (site-chrome.tsx + course-hub.tsx) as plain links: same tabs, Notes is the current one. */
const text = (s) => s.replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
function courseBar(course) {
  const site = "%R%../../";
  const home = `${site}courses/${course.stem}/`;
  const pyq = course.resources.some((r) => /previous year|pyq/i.test(`${r.group || ""} ${r.label}`));
  const tabs = [
    ["Dashboard", home], ["Syllabus", `${home}#syllabus`], ["Resources", `${home}#resources`],
    ...(pyq ? [["PYQs", `${home}#pyq`]] : []),
    ["Notes", "%R%./#chapters"], ["Reviews", `${home}#reviews`],
    ...(course.extra_tabs || []).map((t) => [t.label, `${home}#tab-${t.id}`]),
    ...(course.tips?.length ? [["Common problems", `${home}#problems`]] : []),
  ];
  const icon = (d, size) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="${d}"/></svg>`;
  return `<header class="cbar"><div><a class="back" href="${home}" aria-label="Back">${icon("M12 19l-7-7 7-7M19 12H5", 16)}<span>Back</span></a>`
    + `<span class="code">${course.code}</span><a class="name" href="${home}" title="${text(course.title)}">${text(course.title)}</a>`
    + `<nav class="tabs" aria-label="Course">${tabs.map(([label, href]) => `<a href="${href}"${label === "Notes" ? ' aria-current="true"' : ""}>${text(label)}</a>`).join("")}</nav>`
    + `<select aria-label="Course section">${tabs.map(([label, href]) => `<option value="${href}"${label === "Notes" ? " selected" : ""}>${text(label)}</option>`).join("")}</select>`
    + `<button type="button" id="theme"></button></div></header>`;
}

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  return e.name === "node_modules" ? [] : e.isDirectory() ? files(p) : [p];
}).sort();

const sets = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "notes.json"), "utf8"));
for (const { slug, code } of sets) {
  const dir = path.join(SRC, slug);
  const bar = courseBar(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "courses", `${code.toLowerCase()}.json`), "utf8")));
  const out = path.join(OUT, slug);
  const stamp = path.join(ROOT, ".cache", `notes-${slug}.txt`);
  const hash = crypto.createHash("sha1").update(fs.readFileSync(new URL(import.meta.url))).update(bar);
  for (const file of [...files(ENGINE), ...files(dir)]) hash.update(path.relative(SRC, file)).update(fs.readFileSync(file));
  const key = hash.digest("hex");
  if (fs.existsSync(path.join(out, "chapters.json")) && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === key) {
    console.log(`notes/${slug}: up to date`);
    continue;
  }
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  // The engine wins where both have a file, so a set can also be copied here with its own engine.
  const work = path.join(ROOT, ".cache", "notes", slug);
  fs.rmSync(work, { recursive: true, force: true });
  fs.cpSync(dir, work, { recursive: true });
  fs.cpSync(ENGINE, work, { recursive: true });
  const run = spawnSync(process.execPath, ["build.js"], {
    cwd: work, encoding: "utf8",
    env: { ...process.env, OUT: out, NOTES_HOME: `../../courses/${code.toLowerCase()}/`, NOTES_HOME_NAME: "IITMBS", NOTES_BAR: bar, NOTES_REPORT: REPORT, NOTES_THEME: "companion-theme", NOTES_CLEAN: "1" },
  });
  if (run.status !== 0) {
    console.error(run.stderr || run.stdout);
    process.exit(1);
  }
  let part = "";
  const chapters = [];
  for (const c of require(path.join(work, "src", "chapters.js"))) {
    if (c.part) part = c.part;
    else if (c.ready) chapters.push({ slug: c.slug, title: c.title, line: c.line, part, cheat: fs.existsSync(path.join(work, "src", "chapters", `${c.slug}.sheet.js`)) && fs.readFileSync(path.join(work, "src", "chapters", `${c.slug}.html`), "utf8").includes("{{SHEET}}") });
  }
  // Notes that put their chapters under weeks have these pages for the whole course.
  const pages = Object.entries({ "cheat-all": "Cheat sheet", interview: "Interview", advanced: "Advanced" }).flatMap(([slug, title]) => (require(path.join(work, "src", "site.js")).weeks && fs.existsSync(path.join(out, slug)) ? [{ slug, title }] : []));
  fs.writeFileSync(path.join(out, "chapters.json"), JSON.stringify({ key: require(path.join(work, "src", "site.js")).key, chapters, pages }));
  fs.mkdirSync(path.dirname(stamp), { recursive: true });
  fs.writeFileSync(stamp, key);
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`notes/${slug}: ${chapters.length} chapters built`);
}

// Notes pages are static HTML, so they do not load the Next footer timer.
const timeTag = `<script src="${process.env.BASE_PATH || process.env.NEXT_PUBLIC_BASE_PATH || ""}/site-time.js" defer></script>`;
const stampTime = (dir) => {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) stampTime(file);
    else if (entry.name === "index.html") {
      const html = fs.readFileSync(file, "utf8");
      if (!html.includes("/site-time.js")) fs.writeFileSync(file, html.replace("</body>", `${timeTag}\n</body>`));
    }
  }
};
stampTime(OUT);

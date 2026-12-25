// Catalogs + parses courses that live outside sync.mjs's normal Diploma/Degree trees:
// the Foundation level, and any course whose folder isn't mirrored yet (see
// ALT_COURSE_FOLDERS in drive.mjs, e.g. DA6004). Does not touch sync.mjs/batch.mjs.
import "./canvas-dom.mjs";
import fs from "fs";
import path from "path";
import { downloadPdf, listCourseFolders, listFolder } from "./drive.mjs";
import { parsePaper } from "./normalize.mjs";
import { paperId, parsePaperName, selfCheckNames } from "./parse-name.mjs";

const ROOT = process.cwd();
const CACHE = path.join(ROOT, ".cache", "pyq", "pdf");
const DATA = path.join(ROOT, "data", "pyq");
const PUBLIC = path.join(ROOT, "public", "pyq");

const TARGET_LEVELS = new Set(["foundation", "degree", "diploma"]);
const TARGET_CODES = new Set(["DA6004"]);

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  if (index === -1) return fallback;
  return process.argv[index + 1] || fallback;
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeCatalog(papers) {
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(path.join(DATA, "catalog.json"), JSON.stringify({ generatedAt: new Date().toISOString(), papers }, null, 2));
}

function subjectFor(code, folderName) {
  const file = path.join(ROOT, "data", "courses", `${code.toLowerCase()}.json`);
  if (fs.existsSync(file)) {
    const course = JSON.parse(fs.readFileSync(file, "utf8"));
    return course.title.replace(/&amp;/g, "&");
  }
  return folderName.replace(/_/g, " ") || code;
}

async function catalogTargets() {
  selfCheckNames();
  const courses = await listCourseFolders();
  const targets = courses.filter((course) => TARGET_LEVELS.has(course.level) || TARGET_CODES.has(course.code));
  const catalog = readJson(path.join(DATA, "catalog.json"), { generatedAt: null, papers: [] });
  const byId = new Map(catalog.papers.map((paper) => [paper.id, paper]));
  let named = 0;
  const counts = [];
  for (const course of targets) {
    let kept = 0;
    for (const file of course.files) {
      const parsed = parsePaperName(file.name);
      if (!parsed) continue;
      named += 1;
      kept += 1;
      const meta = { ...parsed, code: parsed.code || course.code };
      const id = paperId(meta);
      const previous = byId.get(id);
      byId.set(id, {
        id,
        code: meta.code,
        subject: subjectFor(meta.code, course.folderName),
        level: course.level,
        examType: meta.examType,
        term: meta.term,
        slot: meta.slot,
        date: meta.date,
        pdfName: meta.pdfName,
        driveFileId: file.id,
        questionCount: previous?.questionCount ?? null,
        totalMarks: previous?.totalMarks ?? null,
        keyedCount: previous?.keyedCount ?? null,
        solutionCount: previous?.solutionCount ?? 0,
        parseStatus: previous?.parseStatus || "listed",
      });
    }
    counts.push(`${course.level} ${course.code}: ${kept} named / ${course.files.length} files`);
  }
  const papers = [...byId.values()].sort((a, b) => a.code.localeCompare(b.code) || a.term.localeCompare(b.term) || a.examType.localeCompare(b.examType));
  writeCatalog(papers);
  console.log(counts.join("\n"));
  console.log(`${papers.length} total papers in catalog now; ${named} named files from the ${targets.length} target course folders this run.`);
}

async function parseListed(id) {
  selfCheckNames();
  const catalogPath = path.join(DATA, "catalog.json");
  const catalog = readJson(catalogPath, { papers: [] });
  const row = catalog.papers.find((paper) => paper.id === id);
  if (!row) throw new Error(`Unknown paper ${id}`);
  const dest = path.join(CACHE, `${row.driveFileId}__${row.pdfName}`);
  let buffer = null;
  if (fs.existsSync(dest)) buffer = fs.readFileSync(dest);
  if (!buffer || buffer.subarray(0, 5).toString("latin1") !== "%PDF-") {
    console.log(`Downloading ${row.pdfName}`);
    buffer = await downloadPdf(row.driveFileId, dest);
  }
  const assetDir = path.join(PUBLIC, "assets", id);
  console.log(`Parsing ${row.pdfName}`);
  let paper;
  try {
    const parsed = await Promise.race([
      parsePaper(buffer, row, assetDir),
      new Promise((_, reject) => setTimeout(() => reject(new Error("parse timed out")), 120000)),
    ]);
    paper = parsed.paper;
    if (!paper) throw new Error(parsed.reason || "no section matched");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Skipped ${row.pdfName}: ${message}`);
    const fresh = readJson(catalogPath, { papers: [] });
    const index = fresh.papers.findIndex((item) => item.id === id);
    if (index >= 0) fresh.papers[index] = { ...fresh.papers[index], parseStatus: "needs_review" };
    writeCatalog(fresh.papers);
    return;
  }
  fs.mkdirSync(path.join(PUBLIC, "papers"), { recursive: true });
  fs.writeFileSync(path.join(PUBLIC, "papers", `${id}.json`), JSON.stringify(paper));
  const scored = paper.questions.filter((question) => !question.skipFromScore);
  const fresh = readJson(catalogPath, { papers: [] });
  const index = fresh.papers.findIndex((item) => item.id === id);
  if (index >= 0) {
    fresh.papers[index] = {
      ...fresh.papers[index],
      questionCount: scored.length,
      totalMarks: paper.totalMarks,
      keyedCount: scored.filter((question) => question.answer).length,
      solutionCount: scored.filter((question) => question.solution.status !== "missing").length,
      parseStatus: paper.parseStatus,
    };
  }
  writeCatalog(fresh.papers);
  const keyed = scored.filter((question) => question.answer).length;
  console.log(`${id}: ${paper.parseStatus}, ${paper.questions.length} questions, ${paper.totalMarks} marks, ${keyed} keyed`);
}

async function main() {
  if (process.argv.includes("--list")) {
    await catalogTargets();
    return;
  }
  const parseId = arg("parse-id", "");
  if (parseId) {
    await parseListed(parseId);
    return;
  }
  console.log("Usage: node scripts/pyq/new-courses.mjs --list | --parse-id <id>");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

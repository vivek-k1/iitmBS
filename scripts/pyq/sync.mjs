import "./canvas-dom.mjs";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { downloadPdf, findCoursePdfs, listCourseFolders } from "./drive.mjs";
import { parsePaper, sameAnswer } from "./normalize.mjs";
import { paperId, parsePaperName, selfCheckNames } from "./parse-name.mjs";

const ROOT = process.cwd();
const CACHE = path.join(ROOT, ".cache", "pyq", "pdf");
const DATA = path.join(ROOT, "data", "pyq");
const PUBLIC = path.join(ROOT, "public", "pyq");

const GOLD = {
  pdfName: "cs2002_2024T1_Q1_AN.pdf",
  sourceNumbers: Array.from({ length: 16 }, (_, i) => String(101 + i)),
  scored: 15,
  skipped: 1,
  marks: 50,
  types: { msq: 5, mcq: 6, nat: 4 },
  keys: { 113: "3", 114: "4", 115: "10", 116: "6" },
};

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

function loadCourse(code) {
  const file = path.join(ROOT, "data", "courses", `${code.toLowerCase()}.json`);
  if (!fs.existsSync(file)) throw new Error(`No course file for ${code}`);
  const course = JSON.parse(fs.readFileSync(file, "utf8"));
  const level = /diploma/i.test(course.program) ? "diploma" : "degree";
  return { code: course.code, title: course.title.replace(/&amp;/g, "&"), level };
}

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function assertGold(paper) {
  if (paper.pdfName !== GOLD.pdfName) return;
  const scored = paper.questions.filter((question) => !question.skipFromScore);
  const skipped = paper.questions.filter((question) => question.skipFromScore);
  const types = { msq: 0, mcq: 0, nat: 0 };
  for (const question of scored) types[question.type] = (types[question.type] || 0) + 1;
  const problems = [];
  const numbers = paper.questions.map((question) => question.sourceNumber);
  if (numbers.join(",") !== GOLD.sourceNumbers.join(",")) problems.push(`questions ${numbers.join(",")} `);
  if (scored.length !== GOLD.scored) problems.push(`scored ${scored.length}`);
  if (skipped.length !== GOLD.skipped) problems.push(`skipped ${skipped.length}`);
  if (paper.totalMarks !== GOLD.marks) problems.push(`marks ${paper.totalMarks}`);
  for (const [type, count] of Object.entries(GOLD.types)) {
    if (types[type] !== count) problems.push(`${type} ${types[type] || 0}`);
  }
  if (!skipped[0] || !/hall ticket/i.test(skipped[0].stemHtml)) problems.push("hall ticket was not skipped");
  for (const [source, value] of Object.entries(GOLD.keys)) {
    const question = paper.questions.find((item) => item.sourceNumber === source);
    if (question?.answer?.value !== value) problems.push(`key ${source} = ${question?.answer?.value || "missing"}`);
  }
  const blank = scored.filter((question) => question.quality === "needs_review");
  if (blank.length) problems.push(`blank questions ${blank.map((question) => question.sourceNumber).join(",")}`);
  if (paper.parseStatus !== "ok") problems.push(`status ${paper.parseStatus}`);
  if (problems.length) {
    console.error("Gold check failed:", problems.join("; "));
    for (const question of paper.questions) {
      const stem = question.stemHtml.replace(/<[^>]+>/g, "").slice(0, 60);
      console.error(`${question.sourceNumber} ${question.type} ${question.marks} skip=${question.skipFromScore} ans=${question.answer?.value || "-"} figs=${question.stemFigures.length} opts=${question.options.length} ${stem}`);
    }
    process.exit(1);
  }
  console.log(`Gold check passed for ${paper.id}: ${GOLD.scored} scored, ${GOLD.marks} marks, hall ticket skipped, 4 official numeric keys.`);
}

function subjectFor(code, folderName) {
  const file = path.join(ROOT, "data", "courses", `${code.toLowerCase()}.json`);
  if (fs.existsSync(file)) {
    const course = JSON.parse(fs.readFileSync(file, "utf8"));
    return course.title.replace(/&amp;/g, "&");
  }
  return folderName.slice(code.length + 1).replace(/_/g, " ") || code;
}

async function catalogEveryCourse() {
  selfCheckNames();
  const courses = await listCourseFolders();
  const catalog = readJson(path.join(DATA, "catalog.json"), { generatedAt: null, papers: [] });
  const byId = new Map(catalog.papers.map((paper) => [paper.id, paper]));
  let named = 0;
  const counts = [];
  for (const course of courses) {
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
    counts.push(`${course.level} ${course.code} ${kept}`);
  }
  const papers = [...byId.values()].sort((a, b) => a.code.localeCompare(b.code) || a.term.localeCompare(b.term) || a.examType.localeCompare(b.examType));
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(path.join(DATA, "catalog.json"), JSON.stringify({ generatedAt: new Date().toISOString(), papers }, null, 2));
  const ready = papers.filter((paper) => paper.parseStatus === "ok").length;
  console.log(counts.join("\n"));
  console.log(`${papers.length} papers listed, ${named} from Drive, ${ready} ready to practise, ${new Set(papers.map((paper) => paper.code)).size} subjects`);
}

function writeCatalog(papers) {
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(path.join(DATA, "catalog.json"), JSON.stringify({ generatedAt: new Date().toISOString(), papers }, null, 2));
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
    assertGold(paper);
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

/** Re-read official keys, figure placement and passages from the cached PDF. Solutions stay unless their key was wrong. */
async function refreshKeys(id) {
  const catalogPath = path.join(DATA, "catalog.json");
  const row = readJson(catalogPath, { papers: [] }).papers.find((paper) => paper.id === id);
  const file = path.join(PUBLIC, "papers", `${id}.json`);
  const paper = readJson(file, null);
  if (!row || !paper) throw new Error(`No parsed paper for ${id}`);
  const dest = path.join(CACHE, `${row.driveFileId}__${row.pdfName}`);
  const buffer = fs.existsSync(dest) ? fs.readFileSync(dest) : await downloadPdf(row.driveFileId, dest);
  const freshAssets = path.join(ROOT, ".cache", "pyq", "keys-assets", id);
  const parsed = await parsePaper(buffer, row, freshAssets);
  if (!parsed.paper) throw new Error(parsed.reason || "no section matched");
  const byId = new Map(parsed.paper.questions.map((question) => [question.officialId, question]));
  let added = 0;
  let changed = 0;
  let moved = 0;
  for (const question of paper.questions) {
    const fresh = byId.get(question.officialId);
    if (question.skipFromScore || !fresh || fresh.type !== question.type) continue;
    if (question.options.length && fresh.options.map((option) => option.sourceId).join() !== question.options.map((option) => option.sourceId).join()) continue;
    const layout = ({ stemHtml, stemFigures, stemContent, options, parentId, quality }) => ({ stemHtml, stemFigures, stemContent, options, parentId, quality });
    if (JSON.stringify(layout(fresh)) !== JSON.stringify(layout(question))) {
      Object.assign(question, layout(fresh));
      moved += 1;
    }
    if (!fresh.answer && question.answer?.source === "official") question.answer = null;
    if (!fresh.answer) continue;
    if (!question.answer) added += 1;
    else if (!sameAnswer(question.answer, fresh.answer)) {
      changed += 1;
      console.log(`${question.questionId}: ${question.answer.source} ${question.answer.optionIds || question.answer.value} -> official ${fresh.answer.optionIds || fresh.answer.value}`);
      question.solution = { status: "missing", steps: [] };
    }
    question.answer = fresh.answer;
  }
  paper.passages = parsed.paper.passages;
  fs.cpSync(freshAssets, path.join(PUBLIC, "assets", id), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(paper));
  const scored = paper.questions.filter((question) => !question.skipFromScore);
  const catalog = readJson(catalogPath, { papers: [] });
  const entry = catalog.papers.find((item) => item.id === id);
  entry.keyedCount = scored.filter((question) => question.answer).length;
  entry.solutionCount = scored.filter((question) => question.solution.status !== "missing").length;
  writeCatalog(catalog.papers);
  console.log(`${id}: ${added} official keys added, ${changed} corrected, ${moved} layouts fixed, ${entry.keyedCount}/${scored.length} keyed`);
}

async function main() {
  const keysId = arg("keys-id", "");
  if (keysId) {
    await refreshKeys(keysId);
    return;
  }
  if (process.argv.includes("--list")) {
    await catalogEveryCourse();
    return;
  }
  const parseId = arg("parse-id", "");
  if (parseId) {
    await parseListed(parseId);
    return;
  }
  selfCheckNames();
  const code = (arg("course", "CS2002") || "CS2002").toUpperCase();
  const all = process.argv.includes("--all");
  const only = all ? "" : arg("paper", "cs2002_2024T1_Q1_AN.pdf");
  const course = loadCourse(code);
  console.log(`Listing ${course.level} papers for ${course.code}`);
  const remote = await findCoursePdfs(course.code, course.level);
  const listed = remote.map((file) => ({ ...file, parsed: parsePaperName(file.name) })).filter((file) => file.parsed);
  console.log(`${listed.length} named papers in the ${course.code} folder`);

  const catalog = readJson(path.join(DATA, "catalog.json"), { generatedAt: null, papers: [] });
  const byId = new Map(catalog.papers.map((paper) => [paper.id, paper]));
  const manifest = readJson(path.join(DATA, "manifest.json"), { generatedAt: null, files: [] });
  const seen = new Map(manifest.files.map((file) => [file.driveFileId, file]));

  for (const file of listed) {
    const meta = { ...file.parsed, code: file.parsed.code || course.code };
    const id = paperId(meta);
    const previous = byId.get(id);
    byId.set(id, {
      id,
      code: meta.code,
      subject: course.title,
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
    if (!seen.has(file.id)) seen.set(file.id, { driveFileId: file.id, name: file.name, sha256: null, bytes: null });
  }

  const targets = listed.filter((file) => !only || file.name === only);
  if (!targets.length) throw new Error(`No paper named ${only}`);

  for (const file of targets) {
    const metaName = { ...file.parsed, code: file.parsed.code || course.code };
    const id = paperId(metaName);
    const dest = path.join(CACHE, `${file.id}__${file.name}`);
    let buffer = null;
    if (fs.existsSync(dest)) buffer = fs.readFileSync(dest);
    else if (fs.existsSync(path.join(ROOT, ".cache", "pyq", file.name))) buffer = fs.readFileSync(path.join(ROOT, ".cache", "pyq", file.name));
    if (!buffer || buffer.subarray(0, 5).toString("latin1") !== "%PDF-") {
      console.log(`Downloading ${file.name}`);
      buffer = await downloadPdf(file.id, dest);
    } else if (!fs.existsSync(dest)) {
      fs.mkdirSync(CACHE, { recursive: true });
      fs.writeFileSync(dest, buffer);
    }
    const hash = sha256(buffer);
    seen.set(file.id, { driveFileId: file.id, name: file.name, sha256: hash, bytes: buffer.length, md5: file.md5 });
    const assetDir = path.join(PUBLIC, "assets", id);
    console.log(`Parsing ${file.name}`);
    let paper;
    try {
      const parsed = await parsePaper(buffer, {
        ...metaName,
        id,
        subject: course.title,
        level: course.level,
        driveFileId: file.id,
      }, assetDir);
      paper = parsed.paper;
      if (!paper) throw new Error(parsed.reason || "no section matched");
      assertGold(paper);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Skipped ${file.name}: ${message}`);
      byId.set(id, { ...byId.get(id), parseStatus: "needs_review" });
      continue;
    }
    fs.mkdirSync(path.join(PUBLIC, "papers"), { recursive: true });
    fs.writeFileSync(path.join(PUBLIC, "papers", `${id}.json`), JSON.stringify(paper));
    const keyed = paper.questions.filter((question) => question.answer && !question.skipFromScore).length;
    byId.set(id, {
      ...byId.get(id),
      questionCount: paper.questions.filter((question) => !question.skipFromScore).length,
      totalMarks: paper.totalMarks,
      keyedCount: keyed,
      solutionCount: paper.questions.filter((question) => question.solution.status !== "missing").length,
      parseStatus: paper.parseStatus,
    });
    console.log(`${id}: ${paper.parseStatus}, ${paper.questions.length} questions, ${paper.totalMarks} marks, ${keyed} keyed`);
  }

  fs.mkdirSync(DATA, { recursive: true });
  const papers = [...byId.values()].sort((a, b) => a.term.localeCompare(b.term) || a.examType.localeCompare(b.examType) || a.slot.localeCompare(b.slot));
  fs.writeFileSync(path.join(DATA, "catalog.json"), JSON.stringify({ generatedAt: new Date().toISOString(), papers }, null, 2));
  fs.writeFileSync(path.join(DATA, "manifest.json"), JSON.stringify({ generatedAt: new Date().toISOString(), files: [...seen.values()] }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

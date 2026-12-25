// Faster replacement for batch.mjs: parses many "listed" papers concurrently inside ONE
// Node process (no per-paper process spawn, pdfjs/canvas loaded once), instead of
// batch.mjs's one-process-per-paper model. Does not touch batch.mjs or sync.mjs.
// Usage: node scripts/pyq/fast-batch.mjs [--concurrency 8] [--course CODE] [--limit N]
import "./canvas-dom.mjs";
import fs from "fs";
import path from "path";
import { downloadPdf } from "./drive.mjs";
import { parsePaper } from "./normalize.mjs";
import { selfCheckNames } from "./parse-name.mjs";

const ROOT = process.cwd();
const CACHE = path.join(ROOT, ".cache", "pyq", "pdf");
const DATA = path.join(ROOT, "data", "pyq");
const PUBLIC = path.join(ROOT, "public", "pyq");
const CATALOG_PATH = path.join(DATA, "catalog.json");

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

selfCheckNames();

const concurrency = Number(arg("concurrency", "8")) || 8;
const course = (arg("course", "") || "").toUpperCase();
const limit = Number(arg("limit", "0")) || Infinity;

const catalog = readJson(CATALOG_PATH, { papers: [] });
let pending = catalog.papers.filter((p) => p.parseStatus === "listed");
if (course) pending = pending.filter((p) => p.code === course);
if (Number.isFinite(limit)) pending = pending.slice(0, limit);

console.log(`${pending.length} papers to parse, concurrency=${concurrency}`);

const results = new Map(); // id -> patch object to merge into catalog row
let writeChain = Promise.resolve();
let doneCount = 0;
let okCount = 0;
let skipCount = 0;
const startedAt = Date.now();

function scheduleFlush() {
  writeChain = writeChain.then(() => {
    const fresh = readJson(CATALOG_PATH, { papers: [] });
    for (const row of fresh.papers) {
      const patch = results.get(row.id);
      if (patch) Object.assign(row, patch);
    }
    fs.writeFileSync(CATALOG_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), papers: fresh.papers }, null, 2));
  });
  return writeChain;
}

async function processOne(row) {
  const dest = path.join(CACHE, `${row.driveFileId}__${row.pdfName}`);
  let buffer = null;
  if (fs.existsSync(dest)) buffer = fs.readFileSync(dest);
  if (!buffer || buffer.subarray(0, 5).toString("latin1") !== "%PDF-") {
    buffer = await downloadPdf(row.driveFileId, dest);
  }
  const assetDir = path.join(PUBLIC, "assets", row.id);
  const parsed = await Promise.race([
    parsePaper(buffer, row, assetDir),
    new Promise((_, reject) => setTimeout(() => reject(new Error("parse timed out")), 120000)),
  ]);
  const paper = parsed.paper;
  if (!paper) throw new Error(parsed.reason || "no section matched");
  fs.mkdirSync(path.join(PUBLIC, "papers"), { recursive: true });
  fs.writeFileSync(path.join(PUBLIC, "papers", `${row.id}.json`), JSON.stringify(paper));
  const scored = paper.questions.filter((q) => !q.skipFromScore);
  return {
    questionCount: scored.length,
    totalMarks: paper.totalMarks,
    keyedCount: scored.filter((q) => q.answer).length,
    solutionCount: scored.filter((q) => q.solution.status !== "missing").length,
    parseStatus: paper.parseStatus,
  };
}

let cursor = 0;
async function worker(workerId) {
  while (cursor < pending.length) {
    const index = cursor++;
    const row = pending[index];
    try {
      const patch = await processOne(row);
      results.set(row.id, patch);
      okCount += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      results.set(row.id, { parseStatus: "needs_review" });
      skipCount += 1;
      console.error(`[w${workerId}] Skipped ${row.pdfName}: ${message}`);
    }
    doneCount += 1;
    if (doneCount % 5 === 0 || doneCount === pending.length) {
      await scheduleFlush();
      const elapsed = (Date.now() - startedAt) / 1000;
      const rate = (doneCount / Math.max(elapsed, 1)) * 60;
      console.log(`${doneCount}/${pending.length} done (ok=${okCount} skip=${skipCount}) ~${rate.toFixed(1)}/min`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(concurrency, pending.length || 1) }, (_, i) => worker(i + 1)));
await scheduleFlush();
console.log(`Finished. ok=${okCount} skip=${skipCount} total=${doneCount}`);

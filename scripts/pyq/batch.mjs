import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const STATE = path.join(ROOT, ".cache", "pyq", "batch-state.json");

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  if (index === -1) return fallback;
  return process.argv[index + 1] || fallback;
}

const course = (arg("course", "") || "").toUpperCase();
const limit = Number(arg("limit", "0")) || Infinity;
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "pyq", "catalog.json"), "utf8"));
// --keys re-reads official keys for papers that are already parsed.
const keys = process.argv.includes("--keys");
let pending = catalog.papers.filter((paper) => (keys ? fs.existsSync(path.join(ROOT, "public", "pyq", "papers", `${paper.id}.json`)) : paper.parseStatus === "listed"));
if (course) pending = pending.filter((paper) => paper.code === course);
if (Number.isFinite(limit)) pending = pending.slice(0, limit);

fs.mkdirSync(path.dirname(STATE), { recursive: true });
console.log(`${pending.length} papers to parse`);

let done = 0;
let failed = 0;
for (const paper of pending) {
  const index = done + failed + 1;
  console.log(`\n[${index}/${pending.length}] ${paper.id}`);
  const result = spawnSync(process.execPath, ["scripts/pyq/sync.mjs", keys ? "--keys-id" : "--parse-id", paper.id], {
    cwd: ROOT,
    stdio: "inherit",
    env: process.env,
  });
  if (result.status === 0) done += 1;
  else failed += 1;
  fs.writeFileSync(STATE, JSON.stringify({
    at: new Date().toISOString(),
    last: paper.id,
    exit: result.status,
    done,
    failed,
    remaining: pending.length - done - failed,
  }, null, 2));
}

console.log(`Batch finished. ${done} completed, ${failed} failed.`);

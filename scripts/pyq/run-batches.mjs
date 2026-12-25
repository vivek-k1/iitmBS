/**
 * Works through every practice-ready paper in batches: option pictures to text, then hints and solutions,
 * then upload, so each batch is live as soon as it is done. Safe to stop and start again.
 *
 *   node scripts/pyq/run-batches.mjs --total-usd 30 [--size 60] [--level degree]
 *
 * Order: Foundation, Diploma, Degree, newest term first. After that, a second try for what is left, and
 * last the stronger model with the official key shown. Progress is in .cache/pyq/batches.json.
 */
import { spawnSync } from "child_process";
import fs from "fs";

const arg = (name, fallback) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : fallback);
const limit = String(arg("total-usd", 10));
const size = Number(arg("size", 60));
const STATE = ".cache/pyq/batches.json";
const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; } };
const state = readJson(STATE, { done: {} });
const stamp = () => new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour12: false });

function run(script, ...args) {
  const result = spawnSync(process.execPath, [`scripts/pyq/${script}`, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
  const lines = `${result.stdout}${result.stderr}`.trim().split(/\r?\n/).filter((line) => !/^Warning/.test(line));
  return { code: result.status, last: lines.at(-1) || "", lines };
}

const LEVELS = ["foundation", "diploma", "degree"];
const papers = readJson("data/pyq/catalog.json", { papers: [] }).papers.filter((paper) => paper.parseStatus === "ok" && (!arg("level") || paper.level === arg("level")))
  .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || b.term.localeCompare(a.term) || a.id.localeCompare(b.id));
const PASSES = [
  { name: "first", steps: [["transcribe-options.mjs"], ["generate-solutions.mjs"]] },
  { name: "again", steps: [["generate-solutions.mjs"]] },
  { name: "key", steps: [["generate-solutions.mjs", "--show-key", "--model", "claude-sonnet-5-6"]] },
];
for (const pass of PASSES) {
  const waiting = papers.filter((paper) => !state.done[`${pass.name}:${paper.id}`]);
  console.log(`== pass "${pass.name}": ${waiting.length} papers left`);
  for (let at = 0; at < waiting.length; at += size) {
    const batch = waiting.slice(at, at + size);
    const ids = batch.map((paper) => paper.id).join(",");
    console.log(`[${stamp()}] ${pass.name} ${at + 1}-${at + batch.length} of ${waiting.length} (${batch[0].level})`);
    let stopped = false;
    for (const [script, ...extra] of pass.steps) {
      const result = run(script, ...extra, "--ids", ids, "--max-usd", limit, "--total-usd", limit, "--concurrency", "32");
      console.log(`   ${result.last}`);
      if (result.code) { stopped = true; break; }
    }
    const applied = run("apply-keys.mjs", ids);
    if (applied.code) { console.log(applied.lines.slice(-5).join("\n")); process.exit(1); }
    const published = run("publish-r2.mjs", "--papers-only", "--only", ids);
    console.log(`   ${published.lines.find((line) => /^Done/.test(line)) || published.last}`);
    if (stopped) { console.log("Stopped early; start again to continue."); process.exit(3); }
    if (!/failed=0/.test(published.lines.join(" "))) { console.log("Upload had failures; this batch will run again next time."); continue; }
    for (const paper of batch) state.done[`${pass.name}:${paper.id}`] = 1;
    fs.writeFileSync(STATE, JSON.stringify(state));
  }
}
console.log(`[${stamp()}] ALL BATCHES DONE, $${readJson(".cache/pyq/spend.json", { usd: 0 }).usd.toFixed(2)} spent`);

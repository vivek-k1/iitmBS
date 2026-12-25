/**
 * Shared Claude API helper for the offline PYQ scripts: reads the key from .env, keeps one spending total.
 * With --batch every request goes through the Message Batches API: half the price, answers within minutes to hours.
 * Batch answers are cached in .cache/pyq/batch, so an interrupted run picks up what was already paid for.
 */
import crypto from "crypto";
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public", "pyq");
const LEDGER = path.join(ROOT, ".cache", "pyq", "spend.json");

for (const line of fs.existsSync(".env") ? fs.readFileSync(".env", "utf8").split(/\r?\n/) : []) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (match && !(match[1] in process.env)) process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2");
}
const API_KEY = process.env.ANTHROPIC_API_KEY;
if (!API_KEY) {
  console.error("Missing ANTHROPIC_API_KEY in .env");
  process.exit(1);
}
export const BASE = (process.env.NEXT_PUBLIC_PYQ_DATA_URL || "https://pub-74da35472abf4a1e9deb45bcfe4811ad.r2.dev").replace(/\/$/, "");

export const arg = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index < 0 ? fallback : process.argv[index + 1];
};
export const readJson = (file, fallback) => {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
};

const PRICES = { "claude-haiku-5-5": [0.1, 0.5], "claude-sonnet-5-6": [2, 10] };
export const MODEL = arg("model", "claude-haiku-5-5");
if (!PRICES[MODEL]) {
  console.error(`No price known for ${MODEL}; add it to PRICES so the spending limit works.`);
  process.exit(1);
}
let total = readJson(LEDGER, { usd: 0 }).usd;
const before = total;
/** --max-usd limits this run; --total-usd limits everything recorded in the ledger. */
export const overBudget = () => total - before >= Number(arg("max-usd", 5)) || total >= Number(arg("total-usd", Infinity));
export const spentNow = () => total - before;
function charge(usage, model, share = 1) {
  total += share * (usage.input_tokens * PRICES[model][0] + usage.output_tokens * PRICES[model][1]) / 1e6;
  fs.mkdirSync(path.dirname(LEDGER), { recursive: true });
  fs.writeFileSync(LEDGER, JSON.stringify({ usd: total }));
}

async function retry(run) {
  for (let attempt = 0; ; attempt++) {
    try { return await run(); } catch (error) {
      if (attempt >= 5 || error.fatal) throw error;
      await new Promise((done) => setTimeout(done, 1500 * 2 ** attempt * (0.7 + Math.random() * 0.6)));
    }
  }
}

export async function loadPaper(id) {
  const local = readJson(path.join(PUBLIC, "papers", `${id}.json`), null);
  if (local) return local;
  return retry(async () => {
    const res = await fetch(`${BASE}/papers/${id}.json`);
    if (!res.ok) throw Object.assign(new Error(`paper ${id}: ${res.status}`), { fatal: res.status === 404 });
    return res.json();
  });
}

const BATCH = process.argv.includes("--batch");
const CACHE = path.join(ROOT, ".cache", "pyq", "batch");
const PENDING = path.join(CACHE, "pending.json");
/** What one batch request has cost on average; only used to stop before the limit, the ledger has real costs. */
const TYPICAL = { "claude-haiku-5-5": 0.0004, "claude-sonnet-5-6": 0.0033 };
const queue = new Map();
let queued = 0, timer = null, loading = 0, submitting = Promise.resolve();
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
async function api(url, init = {}) {
  return retry(async () => {
    const res = await fetch(url, { ...init, headers: { "content-type": "application/json", "x-api-key": API_KEY, "anthropic-version": "2023-06-01" } });
    if (!res.ok) throw Object.assign(new Error(`API ${res.status}: ${(await res.text()).slice(0, 200)}`), { fatal: res.status < 500 && res.status !== 429 });
    return res;
  });
}
/** Waits for a batch, books its real cost and stores every answer. */
async function collect(id) {
  let batch;
  for (;;) {
    batch = await (await api(`https://api.anthropic.com/v1/messages/batches/${id}`)).json();
    if (batch.processing_status === "ended") break;
    await wait(15000);
  }
  let good = 0, bad = 0;
  if (batch.results_url) for (const line of (await (await api(batch.results_url)).text()).split("\n").filter(Boolean)) {
    const { custom_id: hash, result } = JSON.parse(line);
    const file = path.join(CACHE, `${hash}.json`);
    if (result.type !== "succeeded") { bad += 1; continue; }
    good += 1;
    if (fs.existsSync(file)) continue;
    charge(result.message.usage, result.message.model.replace(/-\d{8}$/, ""), 0.5);
    fs.writeFileSync(file, JSON.stringify(result.message.content.find((part) => part.type === "tool_use")?.input ?? null));
  }
  fs.writeFileSync(PENDING, JSON.stringify(readJson(PENDING, []).filter((item) => item !== id)));
  console.log(`  batch ${id}: ${good} answers, ${bad} failed, $${total.toFixed(2)} in total`);
}
function flush() {
  const jobs = [...queue.values()];
  queue.clear(); queued = 0;
  // One batch after another, so the spending total is right before the next one goes out.
  submitting = submitting.then(async () => {
    let left = Math.min(Number(arg("total-usd", Infinity)) - total, Number(arg("max-usd", 5)) - (total - before));
    const send = [];
    for (const job of jobs) {
      left -= TYPICAL[job.params.model];
      if (left >= 0) send.push(job); else job.reject(new Error("spending limit reached, left for later"));
    }
    if (!send.length) return;
    try {
      const made = await (await api("https://api.anthropic.com/v1/messages/batches", { method: "POST", body: JSON.stringify({ requests: send.map(({ hash, params }) => ({ custom_id: hash, params })) }) })).json();
      fs.writeFileSync(PENDING, JSON.stringify([...readJson(PENDING, []), made.id]));
      console.log(`  batch ${made.id}: ${send.length} requests sent`);
      await collect(made.id);
    } catch (error) { for (const job of send) job.reject(error); return; }
    for (const job of send) {
      const answer = readJson(path.join(CACHE, `${job.hash}.json`), null);
      if (answer) job.resolve(answer); else job.reject(new Error("no result in the batch"));
    }
  });
}
function tick() {
  clearTimeout(timer);
  timer = setTimeout(() => (loading ? tick() : queue.size && flush()), 4000);
}
if (BATCH) {
  fs.mkdirSync(CACHE, { recursive: true });
  for (const id of readJson(PENDING, [])) await collect(id);
}
function askBatch(params) {
  // --attempt 2 asks the same question again instead of taking the stored answer.
  const hash = crypto.createHash("sha256").update(JSON.stringify(params) + arg("attempt", "")).digest("hex").slice(0, 40);
  const file = path.join(CACHE, `${hash}.json`);
  const stored = readJson(file, null);
  if (stored) return Promise.resolve(stored);
  return new Promise((resolve, reject) => {
    const twin = queue.get(hash);
    if (twin) { const { resolve: a, reject: b } = twin; twin.resolve = (v) => { a(v); resolve(v); }; twin.reject = (e) => { b(e); reject(e); }; return; }
    queue.set(hash, { hash, params, resolve, reject });
    queued += JSON.stringify(params).length;
    if (queued > 1.2e8 || queue.size >= 4000) flush(); else tick();
  });
}

export async function imageBlock(src) {
  while (BATCH && loading >= 40) await wait(50);
  loading += 1;
  try { return await loadImage(src); } finally { loading -= 1; }
}
async function loadImage(src) {
  const relative = src.replace(/^pyq\//, "");
  // R2 is what students see, so read pictures from there; local copies are only for papers not uploaded yet.
  const local = path.join(PUBLIC, relative);
  const bytes = await retry(async () => {
    const res = await fetch(`${BASE}/${relative}`);
    if (!res.ok) throw Object.assign(new Error(`image ${res.status} ${relative}`), { fatal: res.status === 404 });
    return Buffer.from(await res.arrayBuffer());
  }).catch((error) => {
    if (fs.existsSync(local)) return fs.readFileSync(local);
    throw error;
  });
  return { type: "image", source: { type: "base64", media_type: "image/png", data: bytes.toString("base64") } };
}

/** One request that has to end in a call of `tool`; returns the tool input. */
export async function askTool({ system, tool, content, maxTokens = 16000, model = MODEL }) {
  if (BATCH) return askBatch({ model, max_tokens: maxTokens, system, tools: [tool], tool_choice: { type: "auto" }, messages: [{ role: "user", content }] });
  return retry(async () => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, tools: [tool], tool_choice: { type: "auto" }, messages: [{ role: "user", content }] }),
    });
    if (!res.ok) {
      const message = `API ${res.status}: ${(await res.text()).slice(0, 200)}`;
      throw Object.assign(new Error(message), { fatal: res.status < 500 && res.status !== 429 });
    }
    const data = await res.json();
    charge(data.usage, model);
    const call = data.content.find((part) => part.type === "tool_use");
    if (!call) throw new Error(`no result returned (${data.stop_reason})`);
    return call.input;
  });
}

/** Runs jobs side by side until they are done, the budget is used up, or the key stops working. */
export async function runJobs(jobs, concurrency, work) {
  let cursor = 0, done = 0, failed = 0, stop = "";
  await Promise.all(Array.from({ length: BATCH ? jobs.length : concurrency }, async () => {
    while (cursor < jobs.length && !stop) {
      if (overBudget()) { stop = "spending limit reached"; break; }
      const job = jobs[cursor++];
      try { await work(job); } catch (error) {
        failed += 1;
        if (failed <= 20) console.error(`  ${job.question.questionId}: ${error.message}`);
        if (/API 40[13]|credit balance|billing/i.test(error.message)) stop = "the API refused the key or the account has no credit";
      }
      done += 1;
      if (done % 200 === 0) console.log(`  ${done}/${jobs.length} $${spentNow().toFixed(2)}`);
    }
  }));
  return { done, failed, stop };
}

/**
 * Writes worked steps (they double as hints on the site) for parsed questions that have none, plus a
 * practice key where the paper gives no official one. Results go to data/pyq/keys/{paperId}.json, the
 * same overlay the older papers use; run apply-keys.mjs afterwards to merge them.
 *
 *   node scripts/pyq/generate-solutions.mjs --ids a,b,c        only these papers
 *   node scripts/pyq/generate-solutions.mjs --max-usd 5        stop before spending more than this
 *   node scripts/pyq/generate-solutions.mjs --model <name> --price-in 3 --price-out 15
 *
 * The model never sees the official key. It solves the question first, and its steps are kept only when
 * its own answer matches the key; shown the key, it will argue for it with made-up working.
 *
 * Needs ANTHROPIC_API_KEY in .env. Safe to stop and re-run: finished questions are skipped.
 */
import fs from "fs";
import path from "path";
import { sameAnswer } from "./normalize.mjs";

const ROOT = process.cwd();
const KEYS = path.join(ROOT, "data", "pyq", "keys");
const PUBLIC = path.join(ROOT, "public", "pyq");

for (const line of fs.existsSync(".env") ? fs.readFileSync(".env", "utf8").split(/\r?\n/) : []) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (match && !(match[1] in process.env)) process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2");
}
const API_KEY = process.env.ANTHROPIC_API_KEY;
if (!API_KEY) {
  console.error("Missing ANTHROPIC_API_KEY in .env");
  process.exit(1);
}
const BASE = (process.env.NEXT_PUBLIC_PYQ_DATA_URL || "https://pub-74da35472abf4a1e9deb45bcfe4811ad.r2.dev").replace(/\/$/, "");
const arg = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index < 0 ? fallback : process.argv[index + 1];
};
const only = new Set(String(arg("ids", "")).split(",").filter(Boolean));
const maxUsd = Number(arg("max-usd", 5));
const MODEL = arg("model", "claude-haiku-5-5");
const PRICE = { in: Number(arg("price-in", 0.1)) / 1e6, out: Number(arg("price-out", 0.5)) / 1e6 };
const MISSED = path.join(ROOT, ".cache", "pyq", "unsolved.json");
const concurrency = Number(arg("concurrency", 6));

const TOOL = {
  name: "save_solution",
  description: "Save the worked solution for this question.",
  input_schema: {
    type: "object",
    properties: {
      steps: { type: "array", items: { type: "string" }, description: "2 to 5 short plain-text steps." },
      optionIds: { type: "array", items: { type: "string" }, description: "Your answer for a choice question, as option letters." },
      value: { type: "string", description: "Your answer for a numerical question, digits only." },
      unreadable: { type: "boolean", description: "True if the question cannot be understood from what is shown." },
    },
    required: ["steps"],
  },
};
const SYSTEM = `You write worked solutions for past exam questions of the IIT Madras BS degree. Students see the steps one at a time as hints, then all together as the solution.
Rules:
- 2 to 5 steps, each one or two plain sentences in simple English. No markdown, no LaTeX, no headings, no "Step 1". Write maths in plain text or Unicode.
- Order them as hints: the first step gives the idea, rule or definition to use and must not reveal the answer; middle steps apply it to this question; only the last step states the answer.
- For theory and true/false questions, say why the right statement is right and why the tempting wrong ones are wrong.
- Refer to options by their content, not only by letter.
- Solve the question fully yourself first and check it, then call save_solution exactly once with your answer. The steps must be clean: no false starts, no "wait", no "let me check".
- If your answer fits none of the options, still give the option you find best.
- Never make up facts, figures or values you cannot see. If the question cannot be understood, set "unreadable".`;

let spent = 0;
const plain = (html) => String(html || "").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const readJson = (file, fallback) => {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
};

async function retry(run) {
  for (let attempt = 0; ; attempt++) {
    try { return await run(); } catch (error) {
      if (attempt >= 4 || error.fatal) throw error;
      await new Promise((done) => setTimeout(done, 1500 * 2 ** attempt));
    }
  }
}

async function imageBlock(src) {
  const relative = src.replace(/^pyq\//, "");
  const local = path.join(PUBLIC, relative);
  const bytes = fs.existsSync(local) ? fs.readFileSync(local) : await retry(async () => {
    const res = await fetch(`${BASE}/${relative}`);
    if (!res.ok) throw Object.assign(new Error(`image ${res.status}`), { fatal: res.status === 404 });
    return Buffer.from(await res.arrayBuffer());
  });
  return { type: "image", source: { type: "base64", media_type: "image/png", data: bytes.toString("base64") } };
}

/** Text and pictures in reading order, so inline formulas stay where they belong. */
async function flow(content, html, figures) {
  const parts = [];
  const text = (value) => {
    if (parts.at(-1)?.type === "text") parts.at(-1).text += value;
    else parts.push({ type: "text", text: value });
  };
  if (content?.length) {
    for (const block of content) {
      if (block.kind === "figure") parts.push(await imageBlock(block.src));
      else {
        for (const run of block.runs) {
          if (typeof run === "string") text(run);
          else parts.push(await imageBlock(run.src));
        }
        text("\n");
      }
    }
  } else {
    if (plain(html)) text(`${plain(html)}\n`);
    for (const src of figures) parts.push(await imageBlock(src));
  }
  return parts;
}

async function ask(paper, question) {
  const passage = paper.passages?.find((item) => item.id === question.parentId);
  const content = [{ type: "text", text: `Course: ${paper.subject}\nType: ${question.type === "nat" ? "numerical or short answer" : question.type === "msq" ? "select all that apply" : "one correct option"}\n${passage ? `Passage: ${plain(passage.html)}\n` : ""}Question:\n` }];
  content.push(...await flow(question.stemContent, question.stemHtml, question.stemFigures || []));
  for (const option of question.options || []) {
    content.push({ type: "text", text: `\nOption ${option.id}: ` });
    content.push(...await flow(option.content, option.html, option.figure ? [option.figure] : []));
  }
  content.push({ type: "text", text: "\nSolve it, then save the solution." });
  const blocks = content.filter((part) => part.type !== "text" || part.text.trim());
  return retry(async () => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: 16000, system: SYSTEM, tools: [TOOL], tool_choice: { type: "auto" }, messages: [{ role: "user", content: blocks }] }),
    });
    if (!res.ok) {
      const message = `API ${res.status}: ${(await res.text()).slice(0, 200)}`;
      throw Object.assign(new Error(message), { fatal: res.status < 500 && res.status !== 429 });
    }
    const data = await res.json();
    spent += data.usage.input_tokens * PRICE.in + data.usage.output_tokens * PRICE.out;
    const call = data.content.find((part) => part.type === "tool_use");
    if (!call) throw new Error(`no solution returned (${data.stop_reason})`);
    return call.input;
  });
}

const catalog = readJson(path.join(ROOT, "data", "pyq", "catalog.json"), { papers: [] });
const papers = catalog.papers.filter((paper) => (only.size ? only.has(paper.id) : paper.parseStatus === "ok"));
fs.mkdirSync(KEYS, { recursive: true });
const jobs = [];
const overlays = new Map();
for (const card of papers) {
  let paper = readJson(path.join(PUBLIC, "papers", `${card.id}.json`), null);
  if (!paper) {
    const res = await fetch(`${BASE}/papers/${card.id}.json`).catch(() => null);
    paper = res?.ok ? await res.json() : null;
  }
  if (!paper) { console.log(`${card.id}: no parsed paper, skipped`); continue; }
  const overlay = readJson(path.join(KEYS, `${card.id}.json`), { paperId: card.id, questions: {} });
  overlays.set(card.id, overlay);
  for (const question of paper.questions) {
    if (question.skipFromScore || overlay.questions[question.questionId]?.steps?.length || question.solution?.steps?.length) continue;
    jobs.push({ paper, question, overlay });
  }
}
console.log(`${jobs.length} questions without a solution in ${papers.length} papers. Spending limit $${maxUsd}.`);

let cursor = 0, done = 0, stop = "";
const tally = { saved: 0, mismatch: 0, unreadable: 0, failed: 0 };
const missed = readJson(MISSED, {});
const save = (overlay) => fs.writeFileSync(path.join(KEYS, `${overlay.paperId}.json`), JSON.stringify(overlay, null, 2));
await Promise.all(Array.from({ length: concurrency }, async () => {
  while (cursor < jobs.length && !stop) {
    if (spent >= maxUsd) { stop = `spending limit $${maxUsd} reached`; break; }
    const { paper, question, overlay } = jobs[cursor++];
    try {
      const result = await ask(paper, question);
      const steps = (Array.isArray(result?.steps) ? result.steps : []).map((step) => String(step).trim()).filter(Boolean).slice(0, 6);
      if (result?.unreadable || !steps.length) tally.unreadable += 1;
      else if (question.answer?.source === "official" && !sameAnswer({ optionIds: (result.optionIds || []).map((id) => String(id).toLowerCase()), value: result.value ?? "" }, question.answer)) {
        tally.mismatch += 1;
        missed[question.questionId] = { ...missed[question.questionId], [MODEL]: result.optionIds?.join(",") || result.value || "" };
      } else {
        const official = question.answer?.source === "official";
        const entry = { model: MODEL };
        // With an official key the overlay repeats it; the student-facing answer never comes from the model then.
        if (official) Object.assign(entry, question.answer.optionIds ? { optionIds: question.answer.optionIds } : { value: question.answer.value });
        else if (question.type === "nat") { if (/^-?\d+(\.\d+)?(\/\d+)?$/.test(String(result.value ?? "").trim())) entry.value = String(result.value).trim(); }
        else if (result.optionIds?.length) entry.optionIds = result.optionIds.map((id) => String(id).toLowerCase());
        entry.steps = steps;
        delete missed[question.questionId];
        overlay.questions[question.questionId] = entry;
        tally.saved += 1;
        save(overlay);
      }
    } catch (error) {
      tally.failed += 1;
      console.error(`  ${question.questionId}: ${error.message}`);
      if (/API 40[13]|credit balance|billing/i.test(error.message)) stop = "the API refused the key or the account has no credit";
    }
    done += 1;
    if (done % 50 === 0) console.log(`${done}/${jobs.length} $${spent.toFixed(2)} ${JSON.stringify(tally)}`);
  }
}));
fs.mkdirSync(path.dirname(MISSED), { recursive: true });
fs.writeFileSync(MISSED, JSON.stringify(missed, null, 2));
console.log(`${stop ? `Stopped: ${stop}.` : "Finished."} ${done}/${jobs.length} asked, $${spent.toFixed(2)} spent, ${JSON.stringify(tally)}`);

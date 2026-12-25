/**
 * Writes worked steps (they double as hints on the site) for parsed questions that have none, plus a
 * practice key where the paper gives no official one. Results go to data/pyq/keys/{paperId}.json, the
 * same overlay the older papers use; run apply-keys.mjs afterwards to merge them.
 *
 *   node scripts/pyq/generate-solutions.mjs --ids a,b,c        only these papers
 *   node scripts/pyq/generate-solutions.mjs --max-usd 5        stop before spending more than this
 *   node scripts/pyq/generate-solutions.mjs --model claude-sonnet-5-6
 *   node scripts/pyq/generate-solutions.mjs --show-key ...     last resort for questions the models got wrong:
 *       shows the key, and adds a "Note:" for students when the key does not follow from the question
 *
 * The model never sees the official key. It solves the question first, and its steps are kept only when
 * its own answer matches the key; shown the key, it will argue for it with made-up working.
 *
 * Needs ANTHROPIC_API_KEY in .env. Safe to stop and re-run: finished questions are skipped.
 */
import fs from "fs";
import path from "path";
import { sameAnswer } from "./normalize.mjs";
import { MODEL, arg, askTool, imageBlock, loadPaper, readJson, runJobs, spentNow } from "./claude.mjs";

const ROOT = process.cwd();
const KEYS = path.join(ROOT, "data", "pyq", "keys");
const only = new Set(String(arg("ids", "")).split(",").filter(Boolean));
const MISSED = path.join(ROOT, ".cache", "pyq", "unsolved.json");
const SHOW_KEY = process.argv.includes("--show-key");

const TOOL = {
  name: "save_solution",
  description: "Save the worked solution for this question.",
  input_schema: {
    type: "object",
    properties: {
      steps: { type: "array", items: { type: "string" }, description: "2 to 5 short plain-text steps." },
      optionIds: { type: "array", items: { type: "string" }, description: "Your answer for a choice question, as option letters." },
      value: { type: "string", description: "Your answer for a numerical question, digits only." },
      ...(SHOW_KEY && { doubt: { type: "string", description: "Only if the official key does not follow from the question: one or two sentences for students saying exactly where your result and the key differ." } }),
      noneFit: { type: "boolean", description: "True if your own result is not among the options." },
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
- If your answer fits none of the options, still give the option you find best and set "noneFit".
- Never make up facts, figures or values you cannot see. If the question cannot be understood, set "unreadable".${SHOW_KEY ? `
- The official key is given. First solve the question yourself. If you reach the key, explain it. If the key follows from a course definition or convention, state that definition and use it. If you still cannot reach it, do not invent a justification: write the steps you can defend, let the last step say what the official key is, and fill in "doubt".` : ""}`;

const plain = (html) => String(html || "").replace(/<br>/g, "\n").replace(/<sup>(.*?)<\/sup>/g, "^($1)").replace(/<sub>(.*?)<\/sub>/g, "_($1)").replace(/<[^>]+>/g, " ")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/[ \t]+$/gm, "").trim();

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
  const key = question.answer?.source === "official" ? question.answer : null;
  if (SHOW_KEY && key) content.push({ type: "text", text: `\nOfficial key: ${key.optionIds?.join(", ") ?? key.value}` });
  content.push({ type: "text", text: "\nSolve it, then save the solution." });
  const blocks = content.filter((part) => part.type !== "text" || part.text.trim());
  return askTool({ system: SYSTEM, tool: TOOL, content: blocks });
}

const catalog = readJson(path.join(ROOT, "data", "pyq", "catalog.json"), { papers: [] });
const papers = catalog.papers.filter((paper) => (only.size ? only.has(paper.id) : paper.parseStatus === "ok"));
fs.mkdirSync(KEYS, { recursive: true });
const jobs = [];
for (const card of papers) {
  const paper = await loadPaper(card.id);
  const overlay = readJson(path.join(KEYS, `${card.id}.json`), { paperId: card.id, questions: {} });
  for (const question of paper.questions) {
    if (question.skipFromScore || question.solution?.steps?.length) continue;
    // Steps written for another answer than the official one are never shown, so they count as missing.
    const known = overlay.questions[question.questionId];
    const agrees = question.answer?.source !== "official" || !(known?.optionIds?.length || known?.value != null) || sameAnswer(known, question.answer);
    if (known?.steps?.length && agrees) continue;
    if (SHOW_KEY && question.answer?.source !== "official") continue;
    jobs.push({ paper, question, overlay });
  }
}
const tally = { saved: 0, mismatch: 0, unreadable: 0, doubt: 0 };
const missed = readJson(MISSED, {});
const save = (overlay) => fs.writeFileSync(path.join(KEYS, `${overlay.paperId}.json`), JSON.stringify(overlay, null, 2));
const { done, failed, stop } = await runJobs(jobs, Number(arg("concurrency", 24)), async ({ paper, question, overlay }) => {
      const result = await ask(paper, question);
      const steps = (Array.isArray(result?.steps) ? result.steps : []).map((step) => String(step).trim()).filter(Boolean).slice(0, 6);
      // Without an official key, a "closest option" would be shown as the answer, so it is not kept.
      if (result?.unreadable || !steps.length || (result.noneFit && question.answer?.source !== "official")) tally.unreadable += 1;
      else if (!SHOW_KEY && question.answer?.source === "official" && !sameAnswer({ optionIds: (result.optionIds || []).map((id) => String(id).toLowerCase()), value: result.value ?? "" }, question.answer)) {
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
        if (SHOW_KEY && result.doubt) {
          entry.steps.push(`Note: ${String(result.doubt).trim().replace(/^note:\s*/i, "")}`);
          tally.doubt += 1;
        }
        delete missed[question.questionId];
        overlay.questions[question.questionId] = entry;
        tally.saved += 1;
        save(overlay);
      }
});
fs.mkdirSync(path.dirname(MISSED), { recursive: true });
fs.writeFileSync(MISSED, JSON.stringify(missed, null, 2));
console.log(`solutions (${MODEL}${SHOW_KEY ? ", key shown" : ""}): ${done}/${jobs.length} asked, ${JSON.stringify(tally)}, ${failed} failed, $${spentNow().toFixed(2)}${stop ? `, stopped: ${stop}` : ""}`);
if (stop) process.exitCode = 3;

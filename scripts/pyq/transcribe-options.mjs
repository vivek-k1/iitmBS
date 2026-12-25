/**
 * Turns answer options that are pictures of text into real text. Two separate readings have to agree;
 * otherwise, and for diagrams, plots and matrices, the picture stays. Plain words are read twice by the
 * small model. Formulas and code also need the stronger model, because the small one repeats its own slips
 * there ("X::c()" as "X := c()", a lost "+1" in an exponent); so does anything the first two disagree on.
 * Results are kept in data/pyq/options/{paperId}.json and written into public/pyq/papers.
 *
 *   node scripts/pyq/transcribe-options.mjs --ids a,b,c [--max-usd 1]
 *   node scripts/pyq/transcribe-options.mjs --ids a,b,c --verify --model claude-sonnet-5-6
 *
 *   node scripts/pyq/transcribe-options.mjs --ids a,b,c --again --model claude-sonnet-5-6
 *
 * --again reads the options that are still pictures once more. --verify has another model read the original pictures again; where it reads something else, the picture
 * comes back. Two readings by one model can share a mistake (a lost "+1" in an exponent did get through).
 */
import fs from "fs";
import path from "path";
import { MODEL, arg, askTool, imageBlock, loadPaper, readJson, runJobs, spentNow } from "./claude.mjs";

const OUT = path.join(process.cwd(), "data", "pyq", "options");
const PAPERS = path.join(process.cwd(), "public", "pyq", "papers");
const PRE = '<pre style="white-space:pre-wrap;font-family:ui-monospace,monospace;font-size:.9em;margin:0">';

const TOOL = {
  name: "save_options",
  description: "Save the text of every option.",
  input_schema: {
    type: "object",
    properties: {
      options: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            kind: { type: "string", enum: ["text", "code", "picture"] },
            text: { type: "string", description: "Exact text. Empty for a picture." },
          },
          required: ["id", "kind", "text"],
        },
      },
    },
    required: ["options"],
  },
};
const SYSTEM = `You copy the answer options of an exam question from pictures into text, exactly. Then you call save_options once with every option.
Rules:
- Copy character by character. Never correct, complete, solve, translate or comment. Options are often deliberately wrong or nearly the same as each other; keep every small difference (signs, indices, brackets, quotes, spaces in code, capital letters).
- kind "text": normal sentences, numbers and formulas that read well on a line. Use Unicode for symbols (≤ ≥ ≠ − × ÷ √ ∑ ∫ ∈ ∉ ⊆ ∪ ∩ → ⇒ ∀ ∃ ¬ ∧ ∨ α β θ λ μ σ ∞ ℝ). The only tags allowed are <sub>, <sup>, <b> and <i>. Write a short fraction as a/b, with brackets where they are needed to keep the meaning; put a fraction in brackets when something multiplies it, as in (1/12) ln 4.
- kind "code": program code, commands, queries, HTML or program output. Keep line breaks and indentation exactly. No tags, and no code fences.
- kind "picture": anything that would lose meaning as a line of text, such as diagrams, graphs, plots, trees, circuits, tables, matrices, column vectors, piecewise functions, large stacked formulas, screenshots; also anything you cannot read with certainty.
- Ignore a missing or cut-off background, borders and page marks.`;

const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** x_1, P_{2}, a^n and P^* written as plain characters become real subscripts and superscripts. */
const indices = (html) => html
  .replace(/_\{([^{}<>]+)\}/g, "<sub>$1</sub>").replace(/\^\{([^{}<>]+)\}/g, "<sup>$1</sup>")
  .replace(/(?<![A-Za-z0-9_])([A-Za-z])_([0-9A-Za-z])(?![A-Za-z0-9_])/g, "$1<sub>$2</sub>")
  .replace(/(?<=[A-Za-z0-9)>])\^(n|\d|\*|\+)(?![A-Za-z0-9_])/g, "<sup>$1</sup>");
function toHtml(option) {
  const text = String(option.text || "").replace(/\r/g, "");
  if (option.kind === "picture" || !text.trim()) return null;
  if (option.kind === "code") return `${PRE}${escape(text.replace(/^\n+|\s+$/g, ""))}</pre>`;
  const html = indices(escape(text.trim()).replace(/&lt;(\/?)(sub|sup|b|i)&gt;/g, "<$1$2>").replace(/\n+/g, "<br>"));
  for (const tag of ["sub", "sup", "b", "i"]) if (html.split(`<${tag}>`).length !== html.split(`</${tag}>`).length) return null;
  return `<p>${html}</p>`;
}
/** Same reading apart from styling: italics, dash and quote shapes, and spacing outside code indentation. */
function same(a, b) {
  // Line breaks and indentation only count when both readings call it code.
  const bothCode = [a, b].every((html) => html?.startsWith("<pre"));
  const flat = (html) => {
    if (html === null) return null;
    const text = html.replace(/<pre[^>]*>/, "").replace(/<\/?(pre|p|b|i)>/g, "").replace(/[−–—]/g, "-").replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/[·⋅∙]/g, "·").replace(/∗/g, "*").replace(/[₀-₉]/g, (d) => `<sub>${d.charCodeAt(0) - 0x2080}</sub>`).replace(/ϵ/g, "ε").replace(/∣/g, "|");
    if (bothCode) {
      const lines = text.split("\n").filter((line) => line.trim());
      const depths = [...new Set(lines.map((line) => line.match(/^\s*/)[0].length))].sort((x, y) => x - y);
      return lines.map((line) => depths.indexOf(line.match(/^\s*/)[0].length) + line.replace(/\s+/g, "")).join("\n");
    }
    return text.replace(/<br>/g, "").replace(/\s+/g, "");
  };
  return flat(a) === flat(b);
}

const pictured = (option) => Boolean(option.figure || option.content?.some((block) => block.kind === "figure" || block.runs?.some((run) => run.src)));

const CHECKER = "claude-sonnet-5-6";
/** Words, simple punctuation and plain numbers only: nothing where one missed sign changes the meaning. */
const wordy = (html) => Boolean(html) && !html.startsWith("<pre") && !/<su[bp]>/.test(html)
  && /^[\sA-Za-z0-9.,;:'"“”‘’()?!%/-]*$/.test(html.replace(/<[^>]+>/g, " ")) && /[A-Za-z]{3,}/.test(html) && !/::|:=|\w\(|--|\b[a-zA-Z]\b.*\b[a-zA-Z]\b/.test(html.replace(/<[^>]+>/g, " ").replace(/\b[aAI]\b/g, ""));

async function read(question, reverse, model = MODEL) {
  const list = reverse ? [...question.options].reverse() : question.options;
  const content = [];
  const text = (value) => (content.at(-1)?.type === "text" ? content.at(-1).text += value : content.push({ type: "text", text: value }));
  for (const option of list) {
    text(`\nOption ${option.id}: `);
    if (option.content?.length) {
      for (const block of option.content) {
        if (block.kind === "figure") content.push(await imageBlock(block.src));
        else for (const run of block.runs) typeof run === "string" ? text(run) : content.push(await imageBlock(run.src));
      }
    } else {
      if (option.html) text(option.html.replace(/<[^>]+>/g, " "));
      if (option.figure) content.push(await imageBlock(option.figure));
    }
  }
  text("\nCopy every option now.");
  const result = await askTool({ system: SYSTEM, tool: TOOL, content, maxTokens: 8000, model });
  return new Map((result.options || []).map((option) => [String(option.id).trim().toLowerCase(), toHtml(option)]));
}

/** Puts the original picture back in place of the text. */
function restore(option) {
  option.html = "";
  option.figure = option.scan.figure;
  if (option.scan.content) option.content = option.scan.content;
  delete option.scan;
}

export function applyOptions(paper, overlay) {
  let applied = 0;
  for (const question of paper.questions) {
    const texts = overlay.questions[question.questionId];
    if (!texts) continue;
    for (const option of question.options) {
      if (option.scan && option.id in texts && texts[option.id] !== option.html) restore(option);
      if (!texts[option.id] || !pictured(option)) continue;
      // The original picture stays on record, so a wrong reading can be undone.
      option.scan = { figure: option.figure ?? null, ...(option.content && { content: option.content }) };
      option.html = texts[option.id];
      option.figure = null;
      delete option.content;
      applied += 1;
    }
  }
  return applied;
}

const VERIFY = process.argv.includes("--verify");
const AGAIN = process.argv.includes("--again");
const ids = String(arg("ids", "")).split(",").filter(Boolean);
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(PAPERS, { recursive: true });
const jobs = [];
const loaded = [];
for (const id of ids) {
  const paper = await loadPaper(id);
  const overlay = readJson(path.join(OUT, `${id}.json`), { paperId: id, questions: {} });
  loaded.push({ paper, overlay });
  for (const question of paper.questions) {
    if (VERIFY) {
      const texts = overlay.questions[question.questionId];
      if (texts && !overlay.verified?.[question.questionId] && Object.values(texts).some(Boolean)) jobs.push({ question, overlay, id });
    } else if (!question.skipFromScore && (AGAIN || !overlay.questions[question.questionId]) && question.options.some(pictured)) jobs.push({ question, overlay });
  }
}
const tally = { text: 0, kept: 0 };
const pictures = (question) => {
  const copy = structuredClone(question);
  for (const option of copy.options) if (option.scan) restore(option);
  return copy;
};
async function verify({ question, overlay }) {
  const texts = overlay.questions[question.questionId];
  const fresh = await read(pictures(question), false);
  for (const id of Object.keys(texts)) {
    if (!texts[id]) continue;
    const plain = texts[id].startsWith("<pre") ? texts[id] : indices(texts[id]);
    const agreed = fresh.has(id) && same(plain, fresh.get(id));
    if (!agreed) console.log(`  differs ${question.questionId} ${id}\n     was ${plain.slice(0, 200)}\n     now ${String(fresh.get(id)).slice(0, 200)}`);
    texts[id] = agreed ? plain : null;
    tally[agreed ? "text" : "kept"] += 1;
  }
  (overlay.verified ||= {})[question.questionId] = MODEL;
}
const { done, failed, stop } = await runJobs(jobs, Number(arg("concurrency", 24)), VERIFY ? verify : async ({ question, overlay }) => {
  const [first, second] = await Promise.all([read(question, false), read(question, true)]);
  const wanted = question.options.filter(pictured);
  const easy = wanted.every((option) => wordy(first.get(option.id)) && same(first.get(option.id), second.get(option.id)));
  const pictureOnly = wanted.every((option) => first.get(option.id) === null && second.get(option.id) === null);
  const strong = easy || pictureOnly || MODEL === CHECKER ? null : await read(question, false, CHECKER);
  const settled = (option) => strong.has(option.id) && [first, second].some((reading) => reading.has(option.id) && same(strong.get(option.id), reading.get(option.id)));
  const again = strong && !wanted.every(settled) ? await read(question, true, CHECKER) : null;
  const texts = { ...overlay.questions[question.questionId] };
  for (const option of wanted) {
    const [a, b, c, d] = [first, second, strong, again].map((reading) => reading?.get(option.id) ?? null);
    if (strong) texts[option.id] = c && (settled(option) || same(c, d)) ? c : null;
    else texts[option.id] = a && same(a, b) ? a : null;
  }
  // Two options that read the same mean a difference was missed: keep the pictures for the whole question.
  const all = question.options.map((option) => texts[option.id] || (pictured(option) ? null : option.html)).filter(Boolean);
  if (all.some((html, index) => all.findIndex((other) => same(other, html)) !== index)) for (const id of Object.keys(texts)) texts[id] = null;
  for (const html of Object.values(texts)) tally[html ? "text" : "kept"] += 1;
  overlay.questions[question.questionId] = texts;
});
for (const { paper, overlay } of loaded) {
  if (Object.keys(overlay.questions).length) fs.writeFileSync(path.join(OUT, `${paper.id}.json`), JSON.stringify(overlay, null, 1));
  applyOptions(paper, overlay);
  fs.writeFileSync(path.join(PAPERS, `${paper.id}.json`), JSON.stringify(paper));
}
console.log(`options (${MODEL}): ${done}/${jobs.length} questions, ${tally.text} now text, ${tally.kept} kept as pictures, ${failed} failed, $${spentNow().toFixed(2)}${stop ? `, stopped: ${stop}` : ""}`);
if (stop) process.exitCode = 3;

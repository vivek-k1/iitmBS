/**
 * Looks for wrong or broken questions and keys in every practice-ready paper. No AI and no API key:
 * only the parsed papers are read, nothing is changed. Results go to .cache/pyq/review.json.
 *
 *   node scripts/pyq/review-checks.mjs
 */
import fs from "fs";

const read = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; } };
const papers = read("data/pyq/catalog.json", { papers: [] }).papers.filter((paper) => paper.parseStatus === "ok");
/** Questions a model solved without seeing the key, and got another answer. */
const unsolved = read(".cache/pyq/unsolved.json", {});
const plain = (html) => String(html || "").replace(/<img[^>]*>/g, " [img] ").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const pictured = (item) => Boolean(item.figure || item.content?.some((block) => block.kind === "figure" || block.runs?.some((run) => run.src)));
const NEEDS_FIGURE = /\b(following|given|below|above) (java |python |c |sql |html |javascript )?(code|program|snippet|figure|graph|diagram|table|circuit|image|plot|tree|network)\b|\b(shown|given) (below|above)\b/i;

/** Option letters the last step of a solution settles on, when it names them clearly. */
function concluded(steps) {
  const last = plain(steps.filter((step) => !/^\s*(<p>)?\s*Note:/i.test(step.html || "")).at(-1)?.html);
  const match = last.match(/(?:answer|correct (?:option|choice|answer))s?(?: is| are|:)+ (?:option|choice)?s? ?\(?([a-j])\)?(?=[\s.,:;)]|$)(?!\s*(?:and|,|&))/i);
  return match ? match[1].toLowerCase() : null;
}

const found = [];
for (const card of papers) {
  const paper = read(`public/pyq/papers/${card.id}.json`, null);
  if (!paper) continue;
  for (const question of paper.questions) {
    if (question.skipFromScore) continue;
    const key = question.answer, options = question.options || [], steps = question.solution?.steps || [], stem = plain(question.stemHtml);
    const add = (check, detail = "") => found.push({ check, id: question.questionId, paper: card.id, code: card.code, level: card.level, n: question.paperQNumber, source: key?.source || null, detail });
    if (!key || (key.optionIds ? !key.optionIds.length : String(key.value ?? "").trim() === "")) add("no key");
    if (question.type !== "nat") {
      if (options.length < 2) add("fewer than 2 options", String(options.length));
      const missing = (key?.optionIds || []).filter((id) => !options.some((option) => option.id === id));
      if (missing.length) add("key is not among the options", missing.join());
      if (question.type === "mcq" && key?.optionIds?.length > 1) add("single choice with several keys", key.optionIds.join());
      if (question.type === "msq" && options.length > 2 && key?.optionIds?.length === options.length) add("every option is marked correct", key.optionIds.join());
      const blank = options.filter((option) => !plain(option.html) && !pictured(option));
      if (blank.length) add(blank.some((option) => key?.optionIds?.includes(option.id)) ? "the correct option is blank" : "blank option", blank.map((option) => option.id).join());
      const seen = new Map();
      for (const option of options) {
        // Superscripts, bold syllables and case can be the whole difference, so tags stay in the comparison.
        const text = pictured(option) ? "" : String(option.html || "").replace(/<\/?(p|span|i)[^>]*>/g, "").replace(/\s+/g, "");
        if (text && seen.has(text)) { const both = [seen.get(text), option.id]; add(both.filter((id) => key?.optionIds?.includes(id)).length === 1 ? "same text in a correct and a wrong option" : "two options with the same text", both.join()); }
        seen.set(text, option.id);
      }
      const end = concluded(steps);
      if (end && question.type === "mcq" && key?.optionIds?.length === 1 && end !== key.optionIds[0]) add("solution ends on another option", `${end}, key ${key.optionIds}`);
    } else if (key) {
      const value = String(key.value ?? "");
      if (value && !/^\s*-?[\d.,/]+(e-?\d+)?\s*((-|to|:|–)\s*-?[\d.,/]+)?\s*$/i.test(value)) add("key is not a number", value.slice(0, 60));
    }
    const hasPicture = question.stemFigures?.length || question.stemContent?.some((block) => block.kind === "figure" || block.runs?.some((run) => run.src)) || question.code || /<(pre|table|code|img)/.test(question.stemHtml || "");
    if (NEEDS_FIGURE.test(stem) && !hasPicture && !question.parentId && stem.length < 260) add("figure or code seems to be missing", stem.slice(0, 120));
    if (!stem && !hasPicture) add("empty question");
    if (/noteworthy|closest option|matches (none|no|neither)|none of the (given |listed )?options/i.test(steps.map((step) => plain(step.html)).join(" ")) && key?.source !== "official") add("practice key was a guess");
    if (steps.some((step) => /^Note:.*key/i.test(plain(step.html)))) add("note already doubts the key", plain(steps.find((step) => /^Note:/i.test(plain(step.html))).html).slice(0, 200));
    if (unsolved[question.questionId] && key?.source === "official") add("blind solution differs from the key", `${Object.values(unsolved[question.questionId]).join(" / ")}, key ${key.optionIds?.join() ?? key.value}`);
  }
}
fs.writeFileSync(".cache/pyq/review.json", JSON.stringify(found, null, 1));
const table = {};
for (const item of found) { const row = (table[item.check] ||= { foundation: 0, diploma: 0, degree: 0, total: 0 }); row[item.level] += 1; row.total += 1; }
console.table(table);
console.log(`${new Set(found.map((item) => item.id)).size} different questions in ${new Set(found.map((item) => item.paper)).size} papers`);

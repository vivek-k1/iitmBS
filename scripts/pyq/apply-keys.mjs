import fs from "fs";
import path from "path";
import { sameAnswer } from "./normalize.mjs";

const ROOT = process.cwd();
const KEYS = path.join(ROOT, "data", "pyq", "keys");
const PAPERS = path.join(ROOT, "public", "pyq", "papers");
const CATALOG = path.join(ROOT, "data", "pyq", "catalog.json");

function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function applyOverlay(overlay) {
  const paperPath = path.join(PAPERS, `${overlay.paperId}.json`);
  if (!fs.existsSync(paperPath)) {
    console.error(`No parsed paper for ${overlay.paperId}`);
    return;
  }
  const paper = JSON.parse(fs.readFileSync(paperPath, "utf8"));
  let applied = 0;
  for (const [questionId, key] of Object.entries(overlay.questions || {})) {
    const question = paper.questions.find((item) => item.questionId === questionId);
    if (!question || question.skipFromScore) continue;
    const official = question.answer?.source === "official";
    if (official && (key.optionIds?.length || key.value != null) && !sameAnswer(key, question.answer)) {
      console.warn(`${questionId}: overlay ${key.optionIds || key.value} disagrees with official ${question.answer.optionIds || question.answer.value}, steps not applied`);
      question.solution = { status: "missing", steps: [] };
      continue;
    }
    if (!official && question.type === "nat" && key.value != null && String(key.value).trim()) {
      question.answer = { kind: "nat", value: String(key.value).trim(), tolerance: Number(key.tolerance) || 0, source: "generated" };
    } else if (!official && question.type !== "nat") {
      const optionIds = [...new Set((key.optionIds || []).map((id) => String(id).toLowerCase()))];
      const known = new Set(question.options.map((option) => option.id));
      const letters = optionIds.every((id) => /^[a-z]$/.test(id));
      const knownOk = known.size === 0 ? letters : optionIds.every((id) => known.has(id));
      if (optionIds.length && knownOk && (question.type !== "mcq" || optionIds.length === 1)) {
        question.answer = { kind: question.type, optionIds, source: "generated" };
      }
    }
    const steps = (key.steps || []).filter(Boolean).map((step) => ({ html: `<p>${escapeHtml(step)}</p>` }));
    if (steps.length) question.solution = { status: official ? "reviewed" : "generated", steps };
    if (question.answer || steps.length) applied += 1;
  }
  fs.writeFileSync(paperPath, JSON.stringify(paper));
  const scored = paper.questions.filter((question) => !question.skipFromScore);
  const catalog = JSON.parse(fs.readFileSync(CATALOG, "utf8"));
  const index = catalog.papers.findIndex((item) => item.id === overlay.paperId);
  if (index >= 0) {
    catalog.papers[index] = {
      ...catalog.papers[index],
      keyedCount: scored.filter((question) => question.answer).length,
      solutionCount: scored.filter((question) => question.solution.status !== "missing").length,
    };
    catalog.generatedAt = new Date().toISOString();
    fs.writeFileSync(CATALOG, JSON.stringify(catalog, null, 2));
  }
  console.log(`${overlay.paperId}: ${applied} answers applied`);
}

// Optional argument: paper ids to apply, separated by commas.
const only = process.argv[2] && new Set(process.argv[2].split(",").map((name) => name.replace(/\.json$/, "")));
const files = fs.existsSync(KEYS) ? fs.readdirSync(KEYS).filter((name) => name.endsWith(".json")) : [];
for (const name of files) {
  if (only && !only.has(name.replace(/\.json$/, ""))) continue;
  applyOverlay(JSON.parse(fs.readFileSync(path.join(KEYS, name), "utf8")));
}

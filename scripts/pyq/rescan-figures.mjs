/**
 * Parses the original PDFs again and reports questions whose pictures are missing on the site.
 * No AI, and nothing the site uses is changed: new papers and pictures go to .cache/pyq/rescan.
 *
 *   node scripts/pyq/rescan-figures.mjs [--part 1/4] [--ids a,b]
 */
import fs from "fs";
import path from "path";
import { downloadPdf } from "./drive.mjs";
import { parsePaper } from "./normalize.mjs";

const arg = (name, fallback) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : fallback);
const [part, parts] = arg("part", "1/1").split("/").map(Number);
const only = new Set(arg("ids", "").split(",").filter(Boolean));
const OUT = path.resolve(".cache/pyq/rescan");
for (const dir of ["papers", "assets", "pdf", "done"]) fs.mkdirSync(path.join(OUT, dir), { recursive: true });
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const list = read("data/pyq/catalog.json").papers.filter((paper) => paper.parseStatus === "ok" && (!only.size || only.has(paper.id)))
  .filter((paper, index) => index % parts === part - 1);

const inRuns = (blocks) => (blocks || []).flatMap((block) => (block.kind === "figure" ? [block.src] : block.runs.flatMap((run) => (run.src ? [run.src] : []))));
/** Pictures of the question text and of each option; option text made from a picture still counts as one. */
export const pictures = (question) => ({
  stem: new Set([...(question.stemFigures || []), ...inRuns(question.stemContent)]).size,
  options: (question.options || []).map((option) => new Set([option.figure, option.scan?.figure, ...inRuns(option.content), ...inRuns(option.scan?.content)].filter(Boolean)).size),
});

for (const card of list) {
  const mark = path.join(OUT, "done", `${card.id}.json`);
  if (fs.existsSync(mark)) continue;
  const result = { id: card.id, gaps: [] };
  try {
    const file = path.join(OUT, "pdf", `${card.id}.pdf`);
    if (!fs.existsSync(file)) await downloadPdf(card.driveFileId, file);
    const assets = path.join(OUT, "assets", card.id);
    const { paper, reason } = await parsePaper(fs.readFileSync(file), card, assets);
    if (!paper) result.error = reason;
    else {
      const old = read(`public/pyq/papers/${card.id}.json`);
      const before = new Map(old.questions.map((question) => [question.officialId, question]));
      for (const question of paper.questions) {
        const known = before.get(question.officialId);
        if (!known || question.skipFromScore) continue;
        const a = pictures(known), b = pictures(question);
        const options = question.options.flatMap((option, i) => (b.options[i] > (a.options[i] || 0) ? [option.id] : []));
        if (b.stem > a.stem || options.length) result.gaps.push({ id: known.questionId, stem: b.stem - a.stem, options, blank: options.filter((id) => !known.options.find((option) => option.id === id)?.html) });
        const key = (q) => q.answer?.optionIds?.join() ?? q.answer?.value ?? "";
        if (question.answer && known.answer?.source === "official" && key(question) !== key(known)) (result.keys ||= []).push(`${known.questionId}: site ${key(known)}, PDF ${key(question)}`);
        if (question.options.length > known.options.length) (result.optionsLost ||= []).push(`${known.questionId}: ${known.options.length} of ${question.options.length}`);
      }
      if (result.gaps.length || result.keys || result.optionsLost) fs.writeFileSync(path.join(OUT, "papers", `${card.id}.json`), JSON.stringify(paper));
      else fs.rmSync(assets, { recursive: true, force: true });
    }
  } catch (error) { console.log(card.id, error.message.slice(0, 150)); continue; }
  fs.writeFileSync(mark, JSON.stringify(result));
}
console.log(`part ${part}/${parts} finished`);
process.exit(0);

import fs from "fs";
import path from "path";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const ROOT = process.cwd();
const OUT = path.join(ROOT, ".cache", "pyq", "sheets");

function textOf(html) {
  return String(html || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

const EM = 24;

/** Positioned content as on the site: formulas inline with the text, figures on their own line. */
async function richRows(ctx, label, content, maxWidth) {
  const rows = [];
  let row = { items: [], width: 0, height: 28 };
  const flush = () => {
    if (row.items.length) rows.push(row);
    row = { items: [], width: 0, height: 28 };
  };
  const push = (item) => {
    if (row.items.length && row.width + item.w > maxWidth) flush();
    row.items.push({ ...item, x: row.width });
    row.width += item.w;
    row.height = Math.max(row.height, (item.h || 0) + 6);
  };
  const image = async (src, size) => {
    const file = path.join(ROOT, "public", src);
    if (!fs.existsSync(file)) return push({ text: "[missing image]", w: 160 });
    const img = await loadImage(file);
    const scale = Math.min(size(img), maxWidth / img.width, 1000 / img.height);
    push({ image: img, w: img.width * scale + 6, h: img.height * scale, scale });
  };
  push({ text: `${label}. `, w: ctx.measureText(`${label}. `).width });
  for (const block of content) {
    if (block.kind === "figure") {
      flush();
      await image(block.src, (img) => Math.max(1, (block.width || 0) * 1.4 / img.width));
      flush();
      continue;
    }
    for (const run of block.runs) {
      if (typeof run !== "string") await image(run.src, (img) => run.height * EM / img.height);
      else for (const word of run.split(/(?<=\s)/)) if (word) push({ text: word, w: ctx.measureText(word).width });
    }
    flush();
  }
  flush();
  return rows;
}

async function sheetFor(paper, question) {
  const width = 900;
  const blocks = [];
  blocks.push({ label: question.questionId, text: `${question.type}${question.answer ? `, ${question.answer.source} key ${question.answer.optionIds || `${question.answer.value} ± ${question.answer.tolerance || 0}`}` : ", no key"}` });
  const stem = textOf(question.stemHtml);
  if (question.stemContent) blocks.push({ label: "Stem", content: question.stemContent });
  else if (stem) blocks.push({ label: "Stem", text: stem });
  if (!question.stemContent) for (const src of question.stemFigures || []) blocks.push({ label: "Stem figure", file: path.join(ROOT, "public", src) });
  for (const option of question.options || []) {
    if (option.content) {
      blocks.push({ label: option.id.toUpperCase(), content: option.content });
      continue;
    }
    const optionText = textOf(option.html);
    if (optionText) blocks.push({ label: option.id.toUpperCase(), text: optionText });
    if (option.figure) blocks.push({ label: option.id.toUpperCase(), file: path.join(ROOT, "public", option.figure) });
  }
  const measure = createCanvas(width, 100).getContext("2d");
  measure.font = "20px sans-serif";
  const layout = [];
  for (const block of blocks) {
    if (block.content) {
      const rows = await richRows(measure, block.label, block.content, width - 40);
      layout.push({ kind: "rich", rows, height: rows.reduce((sum, row) => sum + row.height, 16) });
    } else if (block.text) {
      const lines = wrap(measure, `${block.label}. ${block.text}`, width - 40);
      layout.push({ kind: "text", lines, height: lines.length * 28 + 16 });
    } else if (block.file && fs.existsSync(block.file)) {
      const image = await loadImage(block.file);
      const scale = Math.min(860 / image.width, 1000 / image.height, Math.max(1, 48 / Math.min(image.width, image.height)));
      const w = Math.max(48, Math.round(image.width * scale));
      const h = Math.max(48, Math.round(image.height * scale));
      layout.push({ kind: "image", label: block.label, image, w, h, height: h + 36 });
    }
  }
  const height = Math.min(6000, Math.max(80, layout.reduce((sum, item) => sum + item.height, 24)));
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#111111";
  ctx.font = "20px sans-serif";
  let y = 20;
  for (const item of layout) {
    if (item.kind === "rich") {
      for (const row of item.rows) {
        for (const part of row.items) {
          if (part.image) ctx.drawImage(part.image, 20 + part.x, y + (row.height - part.h) / 2, part.image.width * part.scale, part.h);
          else ctx.fillText(part.text, 20 + part.x, y + row.height / 2 + 7);
        }
        y += row.height;
      }
      y += 16;
    } else if (item.kind === "text") {
      for (const line of item.lines) {
        ctx.fillText(line, 20, y + 20);
        y += 28;
      }
      y += 16;
    } else {
      ctx.fillText(item.label, 20, y + 18);
      y += 28;
      ctx.drawImage(item.image, 20, y, item.w, item.h);
      y += item.h + 8;
    }
  }
  const dest = path.join(OUT, paper.id, `${question.questionId}.png`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, canvas.toBuffer("image/png"));
}

const args = process.argv.slice(2);
const ids = [];
let unkeyed = false;
let unsolved = false;
let force = false;
let figures = false;
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--unkeyed") unkeyed = true;
  else if (arg === "--unsolved") unsolved = true;
  else if (arg === "--force") force = true;
  else if (arg === "--figures") figures = true;
  else if (arg === "--course") {
    const prefix = `${args[++i].toLowerCase()}-`;
    ids.push(...fs.readdirSync(path.join(ROOT, "public", "pyq", "papers")).filter((name) => name.startsWith(prefix)).map((name) => name.replace(/\.json$/, "")));
  }
  else if (arg === "--ids-file") {
    const file = args[++i];
    ids.push(...fs.readFileSync(file, "utf8").split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
  } else ids.push(arg);
}

let count = 0;
let skipped = 0;
for (const id of ids) {
  const paperPath = path.join(ROOT, "public", "pyq", "papers", `${id}.json`);
  if (!fs.existsSync(paperPath)) {
    console.log(`missing ${id}`);
    continue;
  }
  const paper = JSON.parse(fs.readFileSync(paperPath, "utf8"));
  for (const question of paper.questions) {
    if (question.skipFromScore) continue;
    if (unkeyed && question.answer) {
      skipped += 1;
      continue;
    }
    if (unsolved && question.answer && question.solution.steps.length) {
      skipped += 1;
      continue;
    }
    const hasFigure = (question.stemFigures && question.stemFigures.length) || question.options.some((option) => option.figure);
    if (figures && !hasFigure) continue;
    const dest = path.join(OUT, paper.id, `${question.questionId}.png`);
    if (!force && fs.existsSync(dest)) {
      skipped += 1;
      continue;
    }
    try {
      await sheetFor(paper, question);
      count += 1;
    } catch (error) {
      console.error(`${paper.id} ${question.questionId}: ${error.message}`);
    }
  }
  console.log(`${id} sheets ready`);
}
console.log(`${count} sheets, ${skipped} skipped`);

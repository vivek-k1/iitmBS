import "./canvas-dom.mjs";
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { createCanvas } from "@napi-rs/canvas";
import { getDocument, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";

const require = createRequire(import.meta.url);
const STANDARD_FONTS = path.join(path.dirname(require.resolve("pdfjs-dist/package.json")), "standard_fonts").replace(/\\/g, "/") + "/";
const STOP = new Set(["using", "and", "the", "for", "with", "from", "into", "level", "diploma", "degree", "introduction"]);

function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function textHtml(lines) {
  const text = lines.map((line) => line.text).join(" ").replace(/\s+/g, " ").trim();
  return text ? `<p>${escapeHtml(text)}</p>` : "";
}

function isAnswerToken(text) {
  return /^[-+]?\d+(?:\.\d+)?(?:\s*,\s*[-+]?\d+(?:\.\d+)?)*$/.test(text) || /^[-+]?\d+\s*\/\s*[-+]?\d+$/.test(text);
}

/** "22.95 to 23.05" is an accepted range: store the midpoint and half-width. */
function answerRange(text) {
  const range = text.match(/^([-+]?\d*\.?\d+)\s*(?:to|<sa_ans_sep>)\s*([-+]?\d*\.?\d+)$/i);
  if (!range) return null;
  const [low, high] = [Number(range[1]), Number(range[2])].sort((a, b) => a - b);
  const round = (value) => Number(value.toFixed(8));
  return { value: String(round((low + high) / 2)), tolerance: round((high - low) / 2) };
}

/** True when a key from an overlay gives the same answer as the official one. */
export function sameAnswer(key, official) {
  if (official.kind !== "nat") return [...(key.optionIds || [])].sort().join() === [...official.optionIds].sort().join();
  const number = (text) => {
    const [top, bottom = "1"] = String(text).split("/");
    return Number(top) / Number(bottom);
  };
  const gap = Math.abs(number(key.value) - number(official.value));
  return Number.isNaN(gap) ? String(key.value) === String(official.value) : gap <= (official.tolerance || 0) + 1e-9;
}

function isMeta(text) {
  return /^(Sub-Section Number|Sub-Section Id|Question Shuffling Allowed|Is Section Default|Section Id|Section type|Section Number|Mandatory or Optional|Number of Questions|Number of Questions to be attempted|Section Marks|Display Number Panel|Section Negative Marks|Group All Questions|Enable Mark as Answered|Clear Response|Maximum Instruction Time|Mandatory\s*:|Is Question|Time\s*:|Question Label|Correct Marks|Number\s*:\s*(Yes|No)\s+Is Question|Show Word Count|Text Areas|Response Type|Answers Case Sensitive|Answers Type|Evaluation Required|Response Time|Think Time|Minimum Instruction|Calculator\s*:|Max\. Selectable Options)/i.test(text);
}

const CONFIRM = /are you sure you have to write exam|cross check your hall ticket|confirm the subjects to be written|this is question paper for the subject/i;

function wordsOf(title) {
  return title
    .toLowerCase()
    .replace(/&amp;|&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

function sectionMatches(section, title) {
  const words = wordsOf(title);
  if (!words.length) return false;
  const hay = [section.label, ...section.questions.flatMap((question) => question.lines.map((line) => line.text))].join(" ").toLowerCase();
  const hits = words.filter((word) => hay.includes(word)).length;
  return hits >= Math.min(3, words.length) && hits / words.length >= 0.6;
}

/**
 * From Sep 2026 some PDFs use a shorter export: no "Section Id" block, a ✔ or ✖ glyph by every
 * option, and the key repeated under "Correct Answer :". In some of them the option text is a picture.
 */
async function isTickedExport(doc) {
  const content = await (await doc.getPage(1)).getTextContent();
  return /[✔✖]/.test(content.items.map((item) => item.str || "").join(""));
}

async function pageLines(doc, ticked) {
  const pages = [];
  const lines = [];
  for (let number = 1; number <= doc.numPages; number++) {
    const page = await doc.getPage(number);
    const viewport = page.getViewport({ scale: 1 });
    pages.push({ number, page, width: viewport.width, height: viewport.height });
    const content = await page.getTextContent();
    const rows = new Map();
    for (const item of content.items) {
      if (!("str" in item) || !(item.str.trim() || (ticked && item.str && item.width > 0))) continue;
      const y = Math.round(item.transform[5]);
      let bucket = null;
      for (const key of rows.keys()) {
        if (Math.abs(key - y) <= 2) { bucket = key; break; }
      }
      if (bucket == null) bucket = y;
      if (!rows.has(bucket)) rows.set(bucket, []);
      rows.get(bucket).push({ x: item.transform[4], width: item.width, str: item.str, size: item.height });
    }
    for (const [y, parts] of [...rows.entries()].sort((a, b) => b[0] - a[0])) {
      const text = parts.sort((a, b) => a.x - b.x).map((part) => part.str).join("").replace(/[ \t]+/g, " ").trim();
      // Ticked exports are browser printouts, so pages carry a "12/9/26, 10:52 AM Title" header and a URL footer.
      if (ticked && (/^\d{1,2}\/\d{1,2}\/\d{2,4}, \d{1,2}:\d{2}(?: [AP]M)?(?:\s|$)/.test(text) || /^https?:\/\/\S+\s+\d+\/\d+$/.test(text))) continue;
      if (text) lines.push({ page: number, y, text, parts, ...(ticked && { ticked: Math.max(...parts.map((part) => part.size || 0)) || 9 }) });
    }
  }
  return { pages, lines };
}

function parseSections(lines, ticked = false) {
  const sections = [];
  let section = { label: "", questions: [] };
  let question = null;
  let passage = null;
  let pendingLabel = "";

  function flushQuestion() {
    if (!question) return;
    section.questions.push(question);
    question = null;
  }

  function startSection(label) {
    flushQuestion();
    if (section.questions.length || section.label) sections.push(section);
    section = { label: label || "", questions: [] };
  }

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const next = lines[index + 1];
    if (next && /^Section Id\s*:/i.test(next.text) && line.text.length < 48 && !line.text.includes(":")) {
      pendingLabel = line.text;
      continue;
    }
    if (/^Section Number\s*:/i.test(line.text)) {
      startSection(pendingLabel);
      pendingLabel = "";
      continue;
    }
    // A comprehension block belongs to the sub-questions after it, not to the question before it.
    const comprehension = line.text.match(/^Question Id\s*:\s*(\d+)\s+Question Type\s*:\s*COMPREHENSION/i)
      || (ticked && line.text.match(/^Question Number\s*:\s*\d+\s+Question Id\s*:\s*(\d+)$/i));
    if (comprehension) {
      if (question) question.end = line;
      flushQuestion();
      // The ticked export has no "Question Numbers : (x to y)"; its passage runs to the next one.
      passage = { officialId: comprehension[1], lines: [line], last: ticked ? Infinity : 0, open: true };
      continue;
    }
    if (passage?.open && !/Question Number\s*:\s*\d+\s+Question Id/i.test(line.text)) {
      const range = `${passage.lines.at(-1).text} ${line.text}`.match(/Question Numbers\s*:\s*\(\s*\d+\s*to\s*(\d+)\s*\)/i);
      if (range) passage.last = Number(range[1]);
      passage.lines.push(line);
      continue;
    }
    const header = line.text.match(/Question Number\s*:\s*(\d+)\s+Question Id\s*:\s*(\d+)\s+Question Type\s*:\s*([A-Za-z]+)/i);
    if (header) {
      flushQuestion();
      question = {
        sourceNumber: header[1],
        officialId: header[2],
        rawType: header[3].toUpperCase(),
        marks: 0,
        numeric: false,
        lines: [line],
        stemLines: [],
        options: [],
        answerRaw: null,
        expectAnswer: false,
      };
      if (passage && Number(header[1]) <= passage.last) {
        if (passage.open) passage.end = line;
        question.passage = passage;
      }
      if (passage) passage.open = false;
      continue;
    }
    if (!question) continue;
    if (question.end) continue;
    // Everything from here on repeats the key, pictures included, so the question ends here.
    if (ticked && /^Correct Answers?\s*:/i.test(line.text)) {
      question.end = line;
      continue;
    }
    question.lines.push(line);
    if (question.expectAnswer && answerRange(line.text)) {
      question.answerRange = answerRange(line.text);
      question.expectAnswer = false;
      continue;
    }
    if (question.expectAnswer && isAnswerToken(line.text)) {
      question.answerRaw = line.text.replace(/\s+/g, "");
      question.expectAnswer = false;
      continue;
    }
    const marks = line.text.match(/^Correct Marks\s*:\s*(\d+(?:\.\d+)?)/i);
    if (marks) {
      question.marks = Number(marks[1]);
      continue;
    }
    if (/^Response Type\s*:\s*Numeric/i.test(line.text)) {
      question.numeric = true;
      continue;
    }
    const possible = line.text.match(/^Possible Answers\s*:\s*(.*)$/i);
    if (possible) {
      const value = possible[1].trim().replace(/\s+/g, "");
      if (answerRange(possible[1].trim())) question.answerRange = answerRange(possible[1].trim());
      else if (value && isAnswerToken(value)) question.answerRaw = value;
      else question.expectAnswer = true;
      question.answered = true;
      question.answerLine = line;
      continue;
    }
    if (isMeta(line.text)) {
      if (question.answered) question.expectAnswer = false;
      continue;
    }
    // Whatever follows "Possible Answers" is the key, so it must never reach the question text.
    if (question.answered && !question.options.length) continue;
    const option = line.text.match(/^(\d{8,})\.\s*(.*)$/);
    if (option && question.optionsFrom) {
      // A raised exponent on the first option is read as a line of its own just above it.
      const raised = question.options.length ? [] : question.optionsFrom;
      question.options.push({ sourceId: option[1], text: [option[2].trim(), ...raised.map((item) => item.text)].join(" ").trim(), y: line.y, page: line.page, ticked: line.ticked, lines: [...raised, line] });
      continue;
    }
    const bare = ticked && question.optionsFrom && line.text.match(/^([✔✖])\s*(.*)$/);
    if (bare) {
      question.options.push({ sourceId: `${question.officialId}-${question.options.length + 1}`, text: bare[2].trim(), correct: bare[1] === "✔", bare: true, y: line.y, page: line.page, lines: [line] });
      continue;
    }
    if (/^Options\s*:/i.test(line.text)) {
      question.optionsFrom = [];
      continue;
    }
    if (question.optionsFrom && !question.options.length) question.optionsFrom.push(line);
    else if (!question.options.length) question.stemLines.push(line);
    else if (question.options.at(-1) && line.text && !isMeta(line.text)) {
      const current = question.options.at(-1);
      current.text = `${current.text} ${line.text}`.trim();
      current.lines.push(line);
    }
  }
  flushQuestion();
  if (section.questions.length || section.label) sections.push(section);
  if (ticked) for (const item of sections) for (const entry of item.questions) finishTicked(entry);
  return sections;
}

const OFFLINE = /answered this question in the offline paper|skipped this question|question does not apply to me/i;
const NOTE_ONLY = /has been mentioned above|just for a reference/i;

/** Reads the ✔/✖ marks off the option text, and recovers printed options from pen-and-paper questions. */
function finishTicked(question) {
  for (const option of question.options) {
    const mark = option.text.match(/^([✔✖])\s*/);
    if (!mark) continue;
    option.correct = mark[1] === "✔";
    option.text = option.text.slice(mark[0].length).trim();
    // A raised exponent can come before the numbered line, so clean every line of the option.
    option.lines = option.lines.map((line) => ({
      ...line,
      parts: line.parts.map((part) => ({ ...part, str: part.str.replace(/[✔✖]/g, "").replace(`${option.sourceId}.`, "") })).filter((part) => part.str.trim()),
    }));
  }
  if (question.options.length && question.options.every((option) => NOTE_ONLY.test(option.text))) question.note = true;
  if (!question.options.length || !question.options.every((option) => OFFLINE.test(option.text))) return;
  // The clickable choices only say whether the answer was written on paper; the real ones are (a), (b)… in the stem.
  const from = question.stemLines.findIndex((line) => /^\(?a\)\s*\S/i.test(line.text));
  const printed = [];
  if (from >= 0) {
    for (const line of question.stemLines.slice(from)) {
      const label = line.text.match(/^\(?([a-h])\)\s*(.*)$/i);
      if (label && label[1].toLowerCase() === String.fromCharCode(97 + printed.length)) {
        const text = label[2].trim();
        printed.push({ sourceId: `${question.officialId}-${printed.length + 1}`, text, y: line.y, page: line.page, lines: [{ ...line, text, parts: [{ ...line.parts[0], str: text }] }] });
      } else if (printed.length) {
        const last = printed.at(-1);
        last.text = `${last.text} ${line.text}`.trim();
        last.lines.push(line);
      }
    }
  }
  if (printed.length >= 2) {
    question.stemLines = question.stemLines.slice(0, from);
    question.options = printed;
  } else {
    question.options = [];
    question.written = true;
  }
}

/** Passage text without the exam software's own labels. */
function passageHtml(passage) {
  const text = passage.lines.slice(1).map((line) => line.text).join(" ");
  const body = text.replace(/^.*?Question Numbers\s*:\s*\([^)]*\)/i, "").replace(/\s*Question Label\s*:\s*Comprehension/i, "").replace(/\s*Sub questions\s*$/i, "").trim();
  return textHtml([{ text: body }]);
}

function chooseSection(sections, title) {
  const matches = sections.filter((section) => sectionMatches(section, title));
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) return matches.sort((a, b) => b.questions.length - a.questions.length)[0];
  const nonempty = sections.filter((section) => section.questions.length);
  return nonempty.length === 1 ? nonempty[0] : null;
}

function questionType(question) {
  if (question.rawType === "MCQ") return "mcq";
  if (question.rawType === "MSQ") return "msq";
  if (question.rawType === "SA" || question.rawType === "NAT") return "nat";
  return null;
}

function multiply(left, right) {
  const [a, b, c, d, e, f] = left;
  const [a2, b2, c2, d2, e2, f2] = right;
  return [a * a2 + c * b2, b * a2 + d * b2, a * c2 + c * d2, b * c2 + d * d2, a * e2 + c * f2 + e, b * e2 + d * f2 + f];
}

function imageToCanvas(obj) {
  if (!obj?.data || !obj.width || !obj.height) return null;
  const canvas = createCanvas(obj.width, obj.height);
  const ctx = canvas.getContext("2d");
  const pixels = ctx.createImageData(obj.width, obj.height);
  const src = obj.data;
  if (obj.kind === 3 && src.length >= obj.width * obj.height * 4) {
    pixels.data.set(src.subarray ? src.subarray(0, pixels.data.length) : src);
  } else if (obj.kind === 2 && src.length >= obj.width * obj.height * 3) {
    for (let i = 0, j = 0; j < pixels.data.length; i += 3, j += 4) {
      pixels.data[j] = src[i];
      pixels.data[j + 1] = src[i + 1];
      pixels.data[j + 2] = src[i + 2];
      pixels.data[j + 3] = 255;
    }
  } else if (src.length >= obj.width * obj.height) {
    for (let i = 0, j = 0; j < pixels.data.length; i += 1, j += 4) {
      pixels.data[j] = src[i];
      pixels.data[j + 1] = src[i];
      pixels.data[j + 2] = src[i];
      pixels.data[j + 3] = 255;
    }
  } else {
    return null;
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

async function collectImages(page, pageNumber) {
  const ops = await page.getOperatorList();
  let ctm = [1, 0, 0, 1, 0, 0];
  const stack = [];
  const images = [];
  for (let index = 0; index < ops.fnArray.length; index++) {
    const fn = ops.fnArray[index];
    const args = ops.argsArray[index];
    if (fn === OPS.save) stack.push(ctm);
    else if (fn === OPS.restore) ctm = stack.pop() || [1, 0, 0, 1, 0, 0];
    else if (fn === OPS.transform) ctm = multiply(ctm, args);
    else if (fn === OPS.paintImageXObject) {
      const [a, b, c, d, e, f] = ctm;
      const w = Math.hypot(a, b);
      const h = Math.hypot(c, d);
      if (w <= 0 || h <= 0) continue;
      const source = page.commonObjs.has(args[0]) ? page.commonObjs : page.objs;
      const obj = await new Promise((resolve) => {
        // Large pictures take a while to decode on a busy computer; giving up early lost them without a word.
        const timer = setTimeout(() => resolve(null), 120000);
        source.get(args[0], (value) => {
          clearTimeout(timer);
          resolve(value);
        });
      });
      const canvas = imageToCanvas(obj);
      if (!canvas) continue;
      // The tick or cross by an option id gives the answer away, so it is never a figure.
      if (canvas.width === 16 && canvas.height === 16 && w <= 13 && h <= 13 && e <= 135) continue;
      images.push({ page: pageNumber, x: e, y: f, w, h, canvas });
    }
  }
  return images;
}

/** Text runs with their fill colour. The PDFs print correct option ids in green and wrong ones in red. */
async function colourRuns(page) {
  const ops = await page.getOperatorList();
  const runs = [];
  const stack = [];
  let fill = "";
  for (let index = 0; index < ops.fnArray.length; index++) {
    const fn = ops.fnArray[index];
    const args = ops.argsArray[index];
    if (fn === OPS.save) stack.push(fill);
    else if (fn === OPS.restore) fill = stack.pop() ?? "";
    else if (fn === OPS.setFillRGBColor) fill = String(args[0]).toLowerCase();
    else if (fn === OPS.showText) {
      const text = args[0].map((glyph) => glyph?.unicode || "").join("");
      if (runs.at(-1)?.fill === fill) runs.at(-1).text += text;
      else runs.push({ fill, text });
    }
  }
  return runs;
}

/** Official option key, or null unless every option is clearly marked and the count fits the type. */
function markedOptions(question, type, runs) {
  const marks = question.options.map((option) => {
    const fills = new Set(runs.filter((run) => run.text.includes(`${option.sourceId}.`)).map((run) => run.fill));
    return fills.size === 1 ? [...fills][0] : null;
  });
  if (!marks.length || !marks.every((fill) => fill === "#008000" || fill === "#ff0000")) return null;
  const optionIds = marks.flatMap((fill, index) => (fill === "#008000" ? [String.fromCharCode(97 + index)] : []));
  if (!optionIds.length || (type === "mcq" && optionIds.length !== 1)) return null;
  return { kind: type, optionIds, source: "official" };
}

/** Key from the ✔ glyphs. Every option has to carry a mark, and one answer means one tick. */
function tickedOptions(question, type) {
  if (!question.options.length || question.options.some((option) => option.correct === undefined)) return null;
  const optionIds = question.options.flatMap((option, index) => (option.correct ? [String.fromCharCode(97 + index)] : []));
  if (!optionIds.length || (type === "mcq" && optionIds.length !== 1)) return null;
  return { kind: type, optionIds, source: "official" };
}

/** Drops the option number printed in green or red at the left of an option picture, and the blank after it. */
function withoutOptionId(image) {
  const { width, height } = image.canvas;
  const { data } = image.canvas.getContext("2d").getImageData(0, 0, width, height);
  const coloured = new Array(width).fill(0);
  const inked = new Array(width).fill(false);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const [r, g, b] = [data[at], data[at + 1], data[at + 2]];
      const tinted = g - Math.max(r, b) > 8 || r - Math.max(g, b) > 8;
      if (Math.min(r, g, b) < 170 && !tinted) inked[x] = true;
      if ((g - r > 60 && g - b > 60) || (r - g > 60 && r - b > 60)) coloured[x] += 1;
    }
  }
  // The number is one run of coloured columns starting near the left edge.
  let start = coloured.findIndex((count) => count > 1);
  if (start < 0 || start > width * 0.2) return null;
  let end = start;
  const gap = Math.max(12, height * 0.35);
  for (let x = start; x < width && x - end <= gap; x++) if (coloured[x] > 1) end = x;
  let left = end + 1;
  while (left < width && !inked[left]) left += 1;
  if (left >= width - 1) return null;
  left = Math.max(end + 1, left - 6);
  const canvas = createCanvas(width - left, height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image.canvas, left, 0, width - left, height, 0, 0, width - left, height);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 4, height);
  return { ...image, canvas, x: image.x + (left / width) * image.w, w: image.w * (1 - left / width) };
}

/** Options whose number and text are one picture beside a bare ✔/✖. */
function pictureOptions(question, images, dir, id) {
  const taken = new Set();
  const options = question.options.map((option, index) => {
    const letter = String.fromCharCode(97 + index);
    const next = question.options[index + 1];
    const own = images.filter((image) => !taken.has(image) && image.page === option.page && image.x >= 45
      && option.y + 3 >= image.y - 2 && option.y + 3 <= image.y + image.h + 2
      && !(next && next.page === image.page && next.y > image.y + image.h));
    const figure = own.sort((a, b) => b.w * b.h - a.w * a.h)[0];
    if (!figure) return null;
    taken.add(figure);
    const clean = withoutOptionId(figure);
    if (!clean) return null;
    const src = writeFigure(clean, dir, id, `${question.officialId}-${letter}.png`);
    return {
      id: letter,
      sourceId: option.sourceId,
      html: option.text ? `<p>${escapeHtml(option.text)}</p>` : "",
      figure: src,
      content: [...(option.text ? [{ kind: "paragraph", runs: [option.text] }] : []), { kind: "figure", src, width: Math.ceil(clean.w * 1.25) }],
    };
  });
  const first = question.options[0];
  const stem = images.filter((image) => !taken.has(image) && displayImage(image)
    && (image.page < first.page || (image.page === first.page && image.y > first.y + 6)))
    .sort((a, b) => a.page - b.page || b.y - a.y);
  const stemFigures = stem.map((image, index) => writeFigure(image, dir, id, `${question.officialId}-stem-${index + 1}.png`));
  const text = question.stemLines.map((line) => line.text).join(" ").replace(/\s+/g, " ").trim();
  return {
    stemFigures,
    stemContent: [
      ...(text ? [{ kind: "paragraph", runs: [text] }] : []),
      ...stem.map((image, index) => ({ kind: "figure", src: stemFigures[index], width: Math.ceil(image.w * 1.25) })),
    ],
    options: options.every(Boolean) ? options : [],
  };
}

function imageInQuestion(image, question, next) {
  const start = question.lines[0];
  const end = question.end || (question.tickedNat && question.answerLine) || next?.lines[0] || null;
  const center = image.y + image.h / 2;
  if (image.page < start.page) return false;
  if (end && image.page > end.page) return false;
  if (image.page === start.page && center > start.y + 4) return false;
  if (end && image.page === end.page && center < end.y - 4) return false;
  if (end && image.page > end.page) return false;
  return image.page > start.page || center <= start.y + 4;
}

function writeFigure(image, dir, id, name) {
  fs.writeFileSync(path.join(dir, name), image.canvas.toBuffer("image/png"));
  image.src = `pyq/assets/${id}/${name}`;
  return image.src;
}

function onTextLine(image, line) {
  // The ticked export centres inline formulas on the text instead of sharing its baseline.
  if (line.ticked) return image.h <= 30 && line.page === image.page && Math.abs(image.y + image.h / 2 - (line.y + 3)) <= 4;
  return image.h <= 30 && line.page === image.page && Math.abs(line.y - image.y) <= 3;
}

function displayImage(image) {
  return image.w >= 20 || image.h >= 20;
}

function positionedContent(lines, images, save) {
  const rows = lines.map((line) => ({
    ...line,
    parts: line.parts.filter((part) => part.x >= 30 || part.str.trim() !== "Inscript"),
    figures: [],
  }));
  const standalone = [];
  const blocks = [];
  const figures = [];
  for (const image of images) {
    // The source PDF paints inline formulas at the same baseline as the text.
    const row = rows.find((line) => onTextLine(image, line));
    if (row) row.figures.push(image);
    else if (displayImage(image)) standalone.push({ page: image.page, y: image.y + image.h, image, scale: rows[0]?.ticked && 14 / rows[0].ticked });
  }
  rows.push(...standalone);
  rows.sort((a, b) => a.page - b.page || b.y - a.y);
  let previous;
  for (const row of rows) {
    if (row.image) {
      const src = save(row.image);
      figures.push(src);
      blocks.push({ kind: "figure", src, width: Math.ceil(row.image.w * (row.scale || 1.15)) });
      previous = undefined;
      continue;
    }
    const parts = [...row.parts, ...row.figures].sort((a, b) => a.x - b.x);
    if (!parts.length) continue;
    const continuation = previous && (previous.page !== row.page || previous.y - row.y <= 30)
      && !/^(?:•|\d+\.)/.test(row.text);
    if (!continuation) blocks.push({ kind: "paragraph", runs: [] });
    const runs = blocks.at(-1).runs;
    let right;
    for (const part of parts) {
      const value = part.str?.trim();
      if (value === "") continue;
      if ((right === undefined ? runs.length > 0 : part.x - right > 1.5) && !/^[,.;:!?)]/.test(value || "")) {
        runs.push(" ");
      }
      if (part.canvas) {
        const src = save(part);
        figures.push(src);
        runs.push({ src, height: Number((part.h / (row.ticked ? row.ticked * 1.25 : 15)).toFixed(3)) });
      } else {
        runs.push(value);
      }
      right = part.x + (part.w ?? part.width);
    }
    previous = row;
  }
  return { blocks, figures };
}

function positionedFigures(question, images, dir, paperId) {
  const before = (image, line) => image.page < line.page || (image.page === line.page && image.y > line.y + 3);
  const firstOption = question.options[0];
  const stemImages = firstOption ? images.filter((image) => before(image, firstOption)) : images;
  function content(lines, figures, label) {
    let number = 0;
    return positionedContent(lines, figures, (image) =>
      writeFigure(image, dir, paperId, `${question.officialId}-layout-${label}-${++number}.png`));
  }
  const choices = question.options.map((option, index) => {
    const next = question.options[index + 1];
    const owned = images.filter((image) => {
      // The PDF prints answer markers in a dedicated column by the option IDs.
      const marker = onTextLine(image, option)
        && Math.abs(image.x - 119) <= 1 && image.w <= 13 && image.h <= 13;
      return !marker && !before(image, option) && (!next || before(image, next));
    });
    const [first, ...rest] = option.lines;
    const parts = first.parts.map((part) => ({ ...part, str: part.str.replace(/^\d{8,}\.\s*/, "") }))
      .filter((part) => part.str);
    return { option, lines: [{ ...first, parts, text: option.text }, ...rest], images: owned };
  });
  const hasTextAroundImage = (lines, figures) => figures.some((image) => lines.some((line) =>
    line.parts.length && (onTextLine(image, line) || (displayImage(image) && before(image, line)))));
  const needsLayout = hasTextAroundImage(question.stemLines, stemImages)
    || choices.some((choice) => hasTextAroundImage(choice.lines, choice.images)
      || choice.images.filter(displayImage).length > 1
      || choice.images.some((image) => !displayImage(image) && onTextLine(image, choice.option))
      || choice.images.some((image) => displayImage(image) && image.page !== choice.option.page));
  if (!needsLayout) return null;

  const stem = content(question.stemLines, stemImages, "stem");
  const options = choices.map(({ option, lines, images }, index) => {
    const id = String.fromCharCode(97 + index);
    const { blocks, figures } = content(lines, images, id);
    return {
      id,
      sourceId: option.sourceId,
      html: option.text ? `<p>${escapeHtml(option.text)}</p>` : "",
      figure: figures[0] ?? null,
      content: blocks,
    };
  });
  if (!stem.blocks.length || options.some((option) => !option.content.length)) return null;
  return { stemFigures: stem.figures, stemContent: stem.blocks, options };
}

function attachFigures(question, images, dir, id) {
  const stem = [];
  const optionFigures = new Map();
  const ordered = [...images].sort((a, b) => a.page - b.page || b.y - a.y);
  for (const image of ordered) {
    const top = image.y + image.h;
    const bottom = image.y;
    let optionIndex = -1;
    question.options.forEach((option, index) => {
      if (option.page !== image.page) return;
      if (option.y <= top + 6 && option.y >= bottom - 10) optionIndex = index;
    });
    if (optionIndex < 0) {
      let nearest = 81;
      question.options.forEach((option, index) => {
        if (option.page !== image.page) return;
        const dist = option.y - top;
        if (dist >= -6 && dist < nearest) {
          optionIndex = index;
          nearest = dist;
        }
      });
    }
    // Tall option images often start on the next page: take the last option before them.
    if (optionIndex < 0) optionIndex = question.options.findLastIndex((option) => option.page < image.page || (option.page === image.page && option.y > top));
    const bucket = optionIndex >= 0 ? optionIndex : "stem";
    const list = bucket === "stem" ? stem : (optionFigures.get(bucket) || []);
    list.push(image.canvas);
    if (bucket !== "stem") optionFigures.set(bucket, list);
  }
  const write = (canvas, name) => {
    const src = writeFigure({ canvas }, dir, id, name);
    const owner = images.find((image) => image.canvas === canvas);
    if (owner) owner.src = src;
    return src;
  };
  const stemFigures = stem.map((image, index) => write(image, `${question.officialId}-stem-${index + 1}.png`));
  const options = question.options.map((option, index) => {
    const images = optionFigures.get(index) || [];
    const best = images.sort((a, b) => b.width * b.height - a.width * a.height)[0];
    return {
      id: String.fromCharCode(97 + index),
      sourceId: option.sourceId,
      html: option.text ? `<p>${escapeHtml(option.text)}</p>` : "",
      figure: best ? write(best, `${question.officialId}-${String.fromCharCode(97 + index)}.png`) : null,
    };
  });
  return { stemFigures, options };
}

export async function parsePaper(buffer, meta, assetDir) {
  const task = getDocument({ data: new Uint8Array(buffer), disableWorker: true, isEvalSupported: false, standardFontDataUrl: STANDARD_FONTS });
  try {
    return await parseDocument(await task.promise, meta, assetDir);
  } finally {
    await task.destroy();
  }
}

async function parseDocument(doc, meta, assetDir) {
  const ticked = await isTickedExport(doc);
  const { pages, lines } = await pageLines(doc, ticked);
  const sections = parseSections(lines, ticked);
  const section = chooseSection(sections, meta.subject);
  if (!section) {
    return { paper: null, reason: `no section matched “${meta.subject}” (${sections.length} sections)` };
  }
  const needed = new Set(section.questions.flatMap((question) => question.lines.map((line) => line.page)));
  const images = [];
  const runs = [];
  for (const info of pages) {
    // Stay inside the section, but keep pages that hold only an image or a shared passage.
    if (info.number < Math.min(...needed) || info.number > Math.max(...needed)) continue;
    images.push(...await collectImages(info.page, info.number));
    runs.push(...await colourRuns(info.page));
  }
  fs.rmSync(assetDir, { recursive: true, force: true });
  fs.mkdirSync(assetDir, { recursive: true });

  const passages = [];
  /** The ticked export mixes formulas into its passages, so each sub-question carries the laid-out passage. */
  function passageBlocks(source) {
    if (!source.blocks) {
      let number = 0;
      const label = /^(Question Label\s*:\s*)?Comprehension(\s+Read the passage below; the questions that follow are based on it\.)?$|^Sub questions$/i;
      const { blocks } = positionedContent(
        source.lines.slice(1).filter((line) => !label.test(line.text)),
        images.filter((image) => imageInQuestion(image, source, null)),
        (image) => writeFigure(image, assetDir, meta.id, `${source.officialId}-passage-${++number}.png`),
      );
      source.blocks = blocks;
    }
    return source.blocks;
  }

  function passageFor(source) {
    if (!source) return null;
    const id = `${meta.id}-p${source.officialId}`;
    let entry = passages.find((item) => item.id === id);
    if (!entry) {
      const figures = images.filter((image) => displayImage(image) && imageInQuestion(image, source, null)).sort((a, b) => a.page - b.page || b.y - a.y)
        .map((image, index) => ({ src: writeFigure(image, assetDir, meta.id, `${source.officialId}-passage-${index + 1}.png`), width: Math.ceil(image.w * 1.15) }));
      entry = { id, html: passageHtml(source), childIds: [], figures };
      passages.push(entry);
    }
    return entry;
  }

  let scored = 0;
  const questions = section.questions.map((question, index) => {
    const type = questionType(question);
    const stemText = question.stemLines.map((line) => line.text).join(" ");
    const skip = CONFIRM.test(stemText) || Boolean(question.note);
    question.tickedNat = ticked && type === "nat";
    if (!skip) scored += 1;
    const owned = images.filter((image) => imageInQuestion(image, question, section.questions[index + 1]));
    const figures = (question.options.some((option) => option.bare) && pictureOptions(question, owned, assetDir, meta.id))
      || (!skip && positionedFigures(question, owned, assetDir, meta.id))
      || attachFigures(question, owned.filter(displayImage), assetDir, meta.id);
    let answer = null;
    if (type === "nat" && question.answerRange) answer = { kind: "nat", ...question.answerRange, source: "official" };
    else if (type === "nat" && question.answerRaw) answer = { kind: "nat", value: question.answerRaw, tolerance: 0, source: "official" };
    else if (type === "mcq" || type === "msq") answer = ticked ? tickedOptions(question, type) : markedOptions(question, type, runs);
    const passage = ticked ? null : passageFor(question.passage);
    if (ticked && question.passage) {
      const blocks = passageBlocks(question.passage);
      const text = question.stemLines.map((line) => line.text).join(" ").replace(/\s+/g, " ").trim();
      figures.stemContent = [
        ...blocks,
        ...(figures.stemContent || [
          ...(text ? [{ kind: "paragraph", runs: [text] }] : []),
          ...figures.stemFigures.map((src) => ({ kind: "figure", src, width: Math.ceil((owned.find((image) => image.src === src)?.w || 494) * 1.15) })),
        ]),
      ];
      figures.stemFigures = [...blocks.flatMap((block) => (block.kind === "figure" ? [block.src] : block.runs.filter((run) => run.src).map((run) => run.src))), ...figures.stemFigures];
    }
    if (passage) {
      passage.childIds.push(`${meta.id}-q${question.sourceNumber}`);
      figures.stemFigures.unshift(...passage.figures.map((figure) => figure.src));
      figures.stemContent?.unshift(...passage.figures.map((figure) => ({ kind: "figure", ...figure })));
    }
    const hasFigure = figures.stemFigures.length > 0 || figures.options.some((option) => option.figure);
    const hasText = Boolean(textHtml(question.stemLines)) || figures.options.some((option) => option.html);
    return {
      questionId: `${meta.id}-q${question.sourceNumber}`,
      paperQNumber: skip ? "0" : String(scored),
      sourceNumber: question.sourceNumber,
      officialId: question.officialId,
      parentId: passage?.html ? passage.id : null,
      marks: question.marks,
      type: type || "mcq",
      skipFromScore: skip,
      // A choice question with nothing to choose from is not ready to practise.
      quality: ticked && type !== "nat" && !question.written && figures.options.length < 2 ? "needs_review" : hasFigure ? "figure" : hasText ? "raw" : "needs_review",
      stemHtml: textHtml(question.stemLines),
      stemFigures: figures.stemFigures,
      stemContent: figures.stemContent,
      latex: [],
      code: null,
      options: figures.options,
      answer,
      solution: { status: "missing", steps: [] },
    };
  });

  const scoredQuestions = questions.filter((question) => !question.skipFromScore);
  const paper = {
    id: meta.id,
    code: meta.code,
    subject: meta.subject,
    level: meta.level,
    examType: meta.examType,
    term: meta.term,
    slot: meta.slot,
    date: meta.date,
    totalMarks: scoredQuestions.reduce((sum, question) => sum + question.marks, 0),
    driveFileId: meta.driveFileId,
    pdfName: meta.pdfName,
    sectionLabel: section.label,
    // A paper without a single question is not ready either.
    // A paper whose choice questions mostly lost their options was not understood, whatever text came out.
    parseStatus: scoredQuestions.length > 0 && scoredQuestions.every((question) => question.quality !== "needs_review")
      && scoredQuestions.filter((question) => question.type !== "nat" && question.options.length < 2).length <= scoredQuestions.length / 2 ? "ok" : "needs_review",
    passages: passages.filter((passage) => passage.html).map(({ figures, ...passage }) => passage),
    questions,
  };
  return { paper, reason: null };
}

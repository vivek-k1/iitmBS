import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const src = path.join(ROOT, "data", "pyq", "catalog.json");
const destDir = path.join(ROOT, "public", "pyq");
const dest = path.join(destDir, "catalog.json");

if (!fs.existsSync(src)) {
  console.error("Missing data/pyq/catalog.json");
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });
// data/pyq/copies.json: papers that hold the same questions as another paper, as {copy: the one that is listed}.
const copies = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "pyq", "copies.json"), "utf8"));
const catalog = JSON.parse(fs.readFileSync(src, "utf8"));
const ready = new Set(catalog.papers.filter((paper) => paper.parseStatus === "ok").map((paper) => paper.id));
catalog.papers = catalog.papers.map((paper) => ready.has(copies[paper.id]) ? { ...paper, copyOf: copies[paper.id] } : paper);
fs.writeFileSync(dest, JSON.stringify(catalog, null, 2));
console.log(`Wrote ${path.relative(ROOT, dest)} (${fs.statSync(dest).size} bytes)`);

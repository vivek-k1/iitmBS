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
fs.copyFileSync(src, dest);
console.log(`Wrote ${path.relative(ROOT, dest)} (${fs.statSync(dest).size} bytes)`);

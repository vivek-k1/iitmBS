/**
 * After `next build`, drop bulky PYQ media from `out/` when NEXT_PUBLIC_PYQ_DATA_URL
 * points at an external host that already mirrors public/pyq/.
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const remote = (process.env.NEXT_PUBLIC_PYQ_DATA_URL || "").trim();
const outPyq = path.join(ROOT, "out", "pyq");

if (!remote) {
  console.log("NEXT_PUBLIC_PYQ_DATA_URL unset, keeping local pyq papers/assets in out/");
  process.exit(0);
}

for (const name of ["papers", "assets"]) {
  const dir = path.join(outPyq, name);
  if (!fs.existsSync(dir)) continue;
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`Removed out/pyq/${name} (served from ${remote})`);
}

/**
 * Upload public/pyq/{catalog.json,papers,assets} to Cloudflare R2.
 *
 * One-time Cloudflare setup:
 * 1. Dash → R2 → Create bucket (e.g. companion-pyq)
 * 2. Bucket → Settings → Public access → Allow Access → copy the r2.dev URL
 * 3. R2 → Manage R2 API Tokens → Create Account API token
 *    (Object Read & Write on that bucket)
 *
 * Local .env (never commit secrets):
 *   R2_ACCOUNT_ID=...
 *   R2_ACCESS_KEY_ID=...
 *   R2_SECRET_ACCESS_KEY=...
 *   R2_BUCKET=companion-pyq
 *   NEXT_PUBLIC_PYQ_DATA_URL=https://pub-xxxx.r2.dev
 *
 * Then: npm run pyq:publish
 * Add NEXT_PUBLIC_PYQ_DATA_URL as a GitHub Actions Variable for Pages deploys.
 */
import fs from "fs";
import path from "path";
import { AwsClient } from "aws4fetch";

const ROOT = process.cwd();
const LOCAL = path.join(ROOT, "public", "pyq");

function loadEnvFile() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const i = trimmed.indexOf("=");
    if (i < 0) continue;
    const key = trimmed.slice(0, i).trim();
    let value = trimmed.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile();

const accountId = process.env.R2_ACCOUNT_ID || "";
const accessKey = process.env.R2_ACCESS_KEY_ID || "";
const secretKey = process.env.R2_SECRET_ACCESS_KEY || "";
const bucket = process.env.R2_BUCKET || "companion-pyq";
const publicBase = (process.env.NEXT_PUBLIC_PYQ_DATA_URL || "").replace(/\/$/, "");

function walk(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) out.push(...walk(full, base));
    else out.push({ full, key: path.relative(base, full).split(path.sep).join("/") });
  }
  return out;
}

function contentType(file) {
  if (file.endsWith(".json")) return "application/json; charset=utf-8";
  if (file.endsWith(".png")) return "image/png";
  if (file.endsWith(".jpg") || file.endsWith(".jpeg")) return "image/jpeg";
  if (file.endsWith(".webp")) return "image/webp";
  if (file.endsWith(".gif")) return "image/gif";
  if (file.endsWith(".svg")) return "image/svg+xml";
  return "application/octet-stream";
}

if (!accountId || !accessKey || !secretKey) {
  console.error(`Missing R2 credentials in .env

Add:
  R2_ACCOUNT_ID=
  R2_ACCESS_KEY_ID=
  R2_SECRET_ACCESS_KEY=
  R2_BUCKET=${bucket}
  NEXT_PUBLIC_PYQ_DATA_URL=https://pub-xxxx.r2.dev
`);
  process.exit(1);
}

if (!fs.existsSync(LOCAL)) {
  console.error(`Missing ${LOCAL}. Run PYQ sync/batch first so papers and assets exist.`);
  process.exit(1);
}

// Always refresh public/pyq/catalog.json from the source of truth right before uploading,
// so a forgotten "prepare-catalog" step can never publish a stale catalog to R2.
{
  const src = path.join(ROOT, "data", "pyq", "catalog.json");
  const dest = path.join(LOCAL, "catalog.json");
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`Refreshed ${path.relative(ROOT, dest)} from data/pyq/catalog.json before publishing.`);
  }
}

const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
const client = new AwsClient({
  accessKeyId: accessKey,
  secretAccessKey: secretKey,
  service: "s3",
  region: "auto",
});

// catalog.json is served from the site's own origin now (R2's free *.r2.dev domain has no
// CDN acceleration and was taking 6-17s for this one small file) — only papers/ and assets/
// need to go to R2.
// "--only id1,id2" uploads just those papers and their pictures.
const onlyAt = process.argv.indexOf("--only");
const only = onlyAt < 0 ? null : new Set(String(process.argv[onlyAt + 1] || "").split(",").filter(Boolean));
if (only && !only.size) {
  console.error("--only needs paper ids, separated by commas.");
  process.exit(1);
}
const files = walk(LOCAL).filter((file) => file.key !== "catalog.json"
  && (!only || only.has(file.key.match(/^(?:papers|assets)\/([^/.]+)/)?.[1]))
  && (!process.argv.includes("--papers-only") || file.key.startsWith("papers/")));
console.log(`Uploading ${files.length} files to R2 bucket "${bucket}"…`);

const concurrency = Number(process.env.R2_UPLOAD_CONCURRENCY || 48);
let ok = 0;
let fail = 0;
let cursor = 0;
const started = Date.now();

async function uploadOne(file) {
  const url = `${endpoint}/${bucket}/${file.key.split("/").map(encodeURIComponent).join("/")}`;
  const body = fs.readFileSync(file.full);
  const res = await client.fetch(url, {
    method: "PUT",
    body,
    headers: {
      "Content-Type": contentType(file.key),
      // catalog.json changes whenever papers are added; keep it short-lived so new papers
      // show up quickly instead of being hidden behind a day-long cache.
      "Cache-Control": file.key === "catalog.json" ? "public, max-age=300" : "public, max-age=86400",
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${text.slice(0, 200)}`);
  }
}

async function worker() {
  while (cursor < files.length) {
    const index = cursor++;
    const file = files[index];
    try {
      await uploadOne(file);
      ok += 1;
      if (ok % 200 === 0 || ok === files.length) {
        const elapsed = (Date.now() - started) / 1000;
        const rate = (ok / Math.max(elapsed, 1)).toFixed(1);
        console.log(`… ${ok}/${files.length} (${rate}/s) fail=${fail}`);
      }
    } catch (err) {
      fail += 1;
      console.error(`FAIL ${file.key}: ${err.message || err}`);
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));

console.log(`Done. uploaded=${ok} failed=${fail}`);
if (publicBase) {
  console.log(`App URL: NEXT_PUBLIC_PYQ_DATA_URL=${publicBase}`);
  console.log(`Smoke check: ${publicBase}/catalog.json`);
} else {
  console.log("Set NEXT_PUBLIC_PYQ_DATA_URL to your R2 public bucket URL (r2.dev or custom domain).");
}

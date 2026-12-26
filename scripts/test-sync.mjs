import { execFile, spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, rm, stat, symlink } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const nextCli = require.resolve("next/dist/bin/next");
const playwrightCli = join(dirname(require.resolve("@playwright/cli/package.json")), "playwright-cli.js");
// Keep the build on the same drive as node_modules for Next.js path resolution on Windows.
const temporaryRoot = resolve(root);
const work = await mkdtemp(join(temporaryRoot, ".sync-test-"));
const app = join(work, "app");
const session = `-s=companion-sync-${process.pid}`;
const assetTypes = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

async function playwright(args) {
  try {
    const { stdout } = await promisify(execFile)(process.execPath, [playwrightCli, session, ...args], {
      cwd: work, encoding: "utf8", timeout: 120_000,
    });
    return stdout.trim();
  } catch (error) {
    throw new Error(error.stderr?.trim() || error.stdout?.trim() || error.message);
  }
}

function serve(directory) {
  return createServer(async (req, res) => {
    try {
      const { pathname, search } = new URL(req.url, "http://127.0.0.1");
      const cookies = req.headers.cookie?.split(/;\s*/) ?? [];
      const skipPrecache = cookies.includes("companion-test-precache=miss");
      const coursesRelease = cookies.find((cookie) => cookie.startsWith("companion-test-courses-release="));
      if (pathname === "/tools/my-term/" && coursesRelease) {
        res.setHeader("Cache-Control", "public, max-age=3600");
        res.setHeader("X-Companion-Test-Release", coursesRelease.split("=")[1]);
      }
      if (skipPrecache && pathname === "/tools/my-term/" && req.headers["sec-fetch-dest"] === "empty" && !missedMyCoursesPrecache) {
        missedMyCoursesPrecache = true;
        return res.writeHead(503, { "Cache-Control": "no-store" }).end();
      }
      const requested = resolve(directory, "." + decodeURIComponent(pathname));
      if (requested !== directory && !requested.startsWith(directory + sep)) return res.writeHead(404).end();
      if (!pathname.endsWith("/") && (await stat(requested)).isDirectory()) {
        return res.writeHead(308, { Location: `${pathname}/${search}` }).end();
      }
      const file = pathname.endsWith("/") ? join(requested, "index.html") : requested;
      const body = await readFile(file);
      res.setHeader("Content-Type", assetTypes[extname(file)] ?? "application/octet-stream");
      res.end(body);
    } catch { res.writeHead(404).end(); }
  });
}

let server;
let browserOpened = false;
let missedMyCoursesPrecache = false;
try {
  await mkdir(app);
  // notes/ is source for public/notes (gitignored); sitemap/loadNotes need chapters.json from the notes build.
  const files = ["src", "public", "data", "notes", "package.json", "next.config.mjs", "tsconfig.json", "tailwind.config.ts", "postcss.config.js"];
  await Promise.all(files.map((file) => cp(join(root, file), join(app, file), { recursive: true })));
  await symlink(join(root, "node_modules"), join(app, "node_modules"), process.platform === "win32" ? "junction" : "dir");
  const notesBuild = spawnSync(process.execPath, [join(root, "scripts", "notes", "build.mjs")], {
    cwd: app,
    env: { ...process.env, NODE_ENV: "production" },
    stdio: "inherit",
  });
  if (notesBuild.error) throw notesBuild.error;
  if (notesBuild.status !== 0) throw new Error("Building interactive notes for the browser test site failed");
  const { term } = JSON.parse(await readFile(join(app, "data", "term-syllabus.json"), "utf8"));
  const build = spawnSync(process.execPath, [nextCli, "build"], {
    cwd: app,
    env: {
      ...process.env,
      NODE_ENV: "production",
      NEXT_TELEMETRY_DISABLED: "1",
      BASE_PATH: "",
      NEXT_PUBLIC_BASE_PATH: "",
      NEXT_PUBLIC_SUPABASE_URL: "https://companion-sync.supabase.test",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-test-key",
      NEXT_PUBLIC_PYQ_DATA_URL: "https://companion-pyq.test",
      NEXT_PUBLIC_GOATCOUNTER: "",
    },
    stdio: "inherit",
  });
  if (build.error) throw build.error;
  if (build.status !== 0) throw new Error("Building the browser test site failed");

  server = serve(join(app, "out"));
  await new Promise((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolveListen);
  });
  const url = new URL(`http://127.0.0.1:${server.address().port}/`);
  url.searchParams.set("term", term);
  const browser = process.env.COMPANION_TEST_BROWSER;
  const open = ["open", url.href, ...(browser ? ["--browser", browser] : [])];
  // The HTTP server and browser need to run concurrently.
  browserOpened = true;
  await playwright(open);
  const raw = await playwright(["run-code", "--raw", "--filename", join(root, "tests", "sync-browser.js")]);
  let report;
  try { report = JSON.parse(raw); } catch { throw new Error(raw || "No browser test results"); }
  if (report.error) throw new Error(`${report.error}\n${JSON.stringify(report)}`);
  if (!missedMyCoursesPrecache) throw new Error("The browser test did not simulate the missed My Courses precache");
  const expected = [
    "freshMyCourses", "offlineCoursesAndMarks", "planner", "gradeConflicts", "emptyList", "moderation",
    "accountIsolation", "legacyGuest", "statusLabels", "practice", "home",
  ];
  for (const name of expected) {
    if (!report[name]) throw new Error(`Missing browser check: ${name}`);
    console.log(`PASS ${report[name]}`);
  }
} finally {
  if (browserOpened) {
    try { await playwright(["close"]); } catch { /* preserve the test result */ }
  }
  if (server) await new Promise((done) => server.close(done));
  if (dirname(work) === temporaryRoot) {
    await rm(work, { recursive: true, force: true, maxRetries: 3 });
  }
}

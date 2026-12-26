// IITMBS service worker: lets the installed app open pages offline.
// Pages: network first, cached copy when offline. Hashed build files: cache first.
// Only same-origin GET requests are touched; sign-in, Supabase and analytics go straight to the network.
const VERSION = "v8";
const PAGES = `companion-pages-${VERSION}`;
const STATIC = `companion-static-${VERSION}`;
const NOTES = `companion-notes-${VERSION}`;
const SCOPE = new URL(self.registration.scope).pathname; // e.g. "/"
const MY_COURSES = "tools/my-term/";
const CORE = ["offline/", "", "courses/", MY_COURSES, "tools/planner/", "tools/calculator/", "dashboard/", "scam-alert/"];
const MAX_PAGES = 250;
const MAX_NOTES = 40; // chapters are up to 1 MB each, so they get their own small cache

function isHeavyPyq(pathname) {
  return pathname.includes("/pyq/papers/") || pathname.includes("/pyq/assets/");
}

async function cachePage(path, pages, statics) {
  const url = SCOPE + path;
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) return;
  const html = await res.clone().text();
  const assets = new Set(html.match(/[^"'\s()]*\/_next\/static\/[^"'\s()]+/g) || []);
  await Promise.all([...assets].map((a) => statics.add(new URL(a, self.location.origin).href).catch(() => undefined)));
  await pages.put(url, res);
}

async function precache() {
  const pages = await caches.open(PAGES);
  const statics = await caches.open(STATIC);
  for (const path of CORE) {
    try {
      await cachePage(path, pages, statics);
    } catch { /* offline during install: skip */ }
  }
}

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keep = new Set([PAGES, STATIC, NOTES]);
    for (const key of await caches.keys()) if (key.startsWith("companion-") && !keep.has(key)) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data !== "cache-my-courses") return;
  event.waitUntil((async () => {
    const pages = await caches.open(PAGES);
    if (await pages.match(SCOPE + MY_COURSES)) return;
    await cachePage(MY_COURSES, pages, await caches.open(STATIC));
  })().catch(() => undefined));
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE)) return;

  if (url.pathname.includes("/_next/static/")) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) event.waitUntil(cache.put(req, res.clone()).catch(() => undefined));
      return res;
    })());
    return;
  }

  // Heavy PYQ papers/figures (~1GB locally): never cache, they fill the SW quota and slow the app.
  if (isHeavyPyq(url.pathname)) {
    event.respondWith(fetch(req));
    return;
  }

  // Pages, page data for in-app navigation, JSON and images: network first, cache when offline.
  const myCoursesPath = SCOPE + MY_COURSES;
  const isMyCourses = url.pathname === myCoursesPath || url.pathname === myCoursesPath.slice(0, -1);
  const isNote = new RegExp(`^${SCOPE}notes/[^/]+/`).test(url.pathname);
  event.respondWith((async () => {
    const cache = await caches.open(isNote ? NOTES : PAGES);
    try {
      // Bypass the HTTP cache for My Courses. Keep the last good response in Cache Storage for offline reloads.
      const res = await fetch(req, isMyCourses ? { cache: "no-store" } : undefined);
      if (res.ok && res.type === "basic") {
        event.waitUntil(cache.put(req, res.clone()).then(() => trim(cache, isNote ? MAX_NOTES : MAX_PAGES)).catch(() => undefined));
      }
      return res;
    } catch (err) {
      const hit = await cache.match(req) || await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === "navigate") {
        const offline = await cache.match(SCOPE + "offline/");
        if (offline) return offline;
      }
      throw err;
    }
  })());
});

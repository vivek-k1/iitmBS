// Weekly link health check for IITMBS.
// Reads data/courses/*.json and data/links.json, checks every outside link and
// every lecture video, and writes link-report.md plus link-report.json.
// Only clear failures are reported as broken: 404/410, a removed YouTube video,
// or a site that cannot be reached. Links that need a sign-in (marked "auth",
// or answering 401/403) and sites that block bots (429, 999) are counted as
// "could not check", never as broken.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SIGN_IN_HOSTS = ["discourse.onlinedegree.iitm.ac.in", "seek.onlinedegree.iitm.ac.in", "script.google.com", "ds.study.iitm.ac.in", "es.study.iitm.ac.in"];
const UA = "Mozilla/5.0 (compatible; IITMBSLinkCheck/1.0; +https://iitmbs.co.in/)";
const TIMEOUT = 20000;
const CONCURRENCY = 8;

const links = new Map(); // url -> [{ where, label }]
const videos = new Map(); // id -> [{ where, label }]
const add = (map, key, ref) => { if (!map.has(key)) map.set(key, []); map.get(key).push(ref); };

const dir = join(ROOT, "data/courses");
for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const course = JSON.parse(readFileSync(join(dir, file), "utf8"));
  for (const r of course.resources || []) {
    if (!/^https?:\/\//.test(r.url || "")) continue;
    if (r.auth && r.auth !== "public") continue;
    add(links, r.url, { where: course.code, label: r.label || r.url });
  }
  for (const week of course.weeks_data || []) {
    for (const item of week.items || []) {
      if (item.v) add(videos, item.v, { where: course.code, label: `${week.w} · ${item.t}` });
    }
  }
}
const site = JSON.parse(readFileSync(join(ROOT, "data/links.json"), "utf8"));
for (const group of site.groups || []) {
  for (const item of group.items || []) {
    for (const l of item.links || []) {
      const auth = l.auth ?? item.auth;
      if (auth && auth !== "public") continue;
      const label = l.label && l.label !== item.title ? `${item.title} · ${l.label}` : item.title;
      if (/^https?:\/\//.test(l.url || "")) add(links, l.url, { where: "Important links", label });
    }
  }
}

async function get(url, method = "HEAD") {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(url, { method, redirect: "follow", signal: ctrl.signal, headers: { "User-Agent": UA, Accept: "*/*" } });
    return { status: res.status };
  } catch (e) {
    return { status: 0, error: e?.cause?.code || e?.name || "error" };
  } finally {
    clearTimeout(timer);
  }
}

function verdict(status) {
  if (status >= 200 && status < 400) return "ok";
  if ([401, 403, 407, 429, 999].includes(status)) return "unchecked";
  if (status === 404 || status === 410) return "broken";
  return "retry";
}

async function checkLink(url) {
  const host = new URL(url).hostname;
  if (SIGN_IN_HOSTS.includes(host)) return { result: "unchecked", detail: "needs sign-in" };
  if (/(^|\.)youtube\.com$|^youtu\.be$/.test(host)) {
    const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, "GET");
    if (r.status === 200) return { result: "ok" };
    // channels and some playlists have no oEmbed: fall back to the page itself.
  }
  let r = await get(url, "HEAD");
  if (verdict(r.status) !== "ok" && verdict(r.status) !== "unchecked") r = await get(url, "GET");
  let v = verdict(r.status);
  if (v === "retry") {
    await new Promise((ok) => setTimeout(ok, 3000));
    r = await get(url, "GET");
    v = verdict(r.status);
    if (v === "retry") v = r.status >= 500 || r.status === 0 ? "broken" : "unchecked";
  }
  return { result: v, detail: r.status ? `HTTP ${r.status}` : r.error };
}

async function checkVideo(id) {
  const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, "GET");
  if (r.status === 200) return { result: "ok" };
  if (r.status === 404 || r.status === 410) return { result: "broken", detail: `Video unavailable (HTTP ${r.status})` };
  return { result: "unchecked", detail: r.status ? `HTTP ${r.status}` : r.error };
}

async function pool(items, fn) {
  const out = new Map();
  let i = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (i < items.length) {
      const key = items[i++];
      out.set(key, await fn(key));
    }
  }));
  return out;
}

const linkResults = await pool([...links.keys()], checkLink);
const videoResults = await pool([...videos.keys()], checkVideo);

const broken = [];
let unchecked = 0;
for (const [url, res] of linkResults) {
  if (res.result === "broken") for (const ref of links.get(url)) broken.push({ ...ref, url, detail: res.detail });
  if (res.result === "unchecked") unchecked++;
}
for (const [id, res] of videoResults) {
  if (res.result === "broken") for (const ref of videos.get(id)) broken.push({ ...ref, url: `https://www.youtube.com/watch?v=${id}`, detail: res.detail });
  if (res.result === "unchecked") unchecked++;
}
broken.sort((a, b) => a.where.localeCompare(b.where) || a.label.localeCompare(b.label));

const date = new Date().toISOString().slice(0, 10);
const lines = [
  `Checked on ${date}: ${links.size} links and ${videos.size} lecture videos.`,
  "",
  broken.length ? `**Broken: ${broken.length}**` : "**Nothing broken.**",
  `Could not check (sign-in needed or the site blocks bots): ${unchecked}. Links marked as needing an IITM sign-in are skipped.`,
  "",
];
if (broken.length) {
  lines.push("| Where | Item | Problem |", "|---|---|---|");
  for (const b of broken) lines.push(`| ${b.where} | [${b.label.replace(/\|/g, "/")}](${b.url}) | ${b.detail} |`);
}
writeFileSync(join(ROOT, "link-report.md"), lines.join("\n") + "\n");
writeFileSync(join(ROOT, "link-report.json"), JSON.stringify({ date, links: links.size, videos: videos.size, unchecked, broken }, null, 1) + "\n");
console.log(lines.slice(0, 4).join("\n"));

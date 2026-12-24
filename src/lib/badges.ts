import type { Resource } from "./types";

export function isPyq(resource: Resource) {
  return /previous year|pyq/i.test(`${resource.group || ""} ${resource.label}`);
}

/** Same rules as tools/generate.py `_login_badge`. */
export function loginBadge(resource: { auth?: string; url?: string }): string {
  const auth = resource.auth || "";
  if (auth === "iitm") return "IITM login required";
  if (auth === "site") return "Login needed for full access";
  if (auth === "public") return "";
  const host = resourceHost(resource.url || "");
  if (["ds.study.iitm.ac.in", "es.study.iitm.ac.in", "seek.onlinedegree.iitm.ac.in"].includes(host)) return "IITM login required";
  if (host === "discourse.onlinedegree.iitm.ac.in") return "Discourse login required";
  return "";
}

export function resourceHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function resourceKind(url: string): "video" | "drive" | "pdf" | "web" {
  const host = resourceHost(url);
  if (host.includes("youtube.com") || host === "youtu.be") return "video";
  if (host.includes("drive.google.com") || host.includes("docs.google.com")) return "drive";
  if (/\.pdf($|\?)/i.test(url)) return "pdf";
  return "web";
}

export const GROUP_ORDER = [
  "Previous year questions",
  "Course material",
  "Notes",
  "Practice",
];

export function groupTabs(resources: Resource[]) {
  const present = new Set(resources.map((r) => r.group || ""));
  const named = GROUP_ORDER.filter((g) => present.has(g));
  const rest = [...present].filter((g) => g && !GROUP_ORDER.includes(g)).sort((a, b) => a.localeCompare(b));
  const tabs = ["All", ...named, ...rest];
  if (present.has("")) tabs.push("Other");
  return tabs;
}

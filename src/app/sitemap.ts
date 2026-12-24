import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { loadCourses } from "@/lib/content";
import { loadNotes } from "@/lib/notes";

export const dynamic = "force-static";

const PAGES = ["", "courses/", "practice/", "notes/", "dashboard/", "scam-alert/", "tools/calculator/", "tools/my-term/", "tools/nptel/", "tools/planner/", "about/links/", "about/updates/", "about/contributors/"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL.endsWith("/") ? SITE_URL : `${SITE_URL}/`;
  return [
    ...PAGES.map((path) => ({ url: base + path })),
    ...loadNotes().flatMap((set) => ["", ...set.chapters.map((c) => `${c.slug}/`)].map((page) => ({ url: `${base}notes/${set.slug}/${page}` }))),
    ...loadCourses().map((course) => ({ url: `${base}courses/${course.stem}/` })),
  ];
}

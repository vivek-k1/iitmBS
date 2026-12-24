"use client";

import Link from "next/link";
import { PageHeading } from "./page-heading";
import { useEffect, useMemo, useState } from "react";
import { indexText, matchesQuery } from "@/lib/search";
import { decodeText } from "@/lib/utils";
import type { CatalogSection, CourseSummary } from "@/lib/types";

const STORE = "companion-catalog-view";

export function CourseCatalog({ sections, summaries }: { sections: CatalogSection[]; summaries: CourseSummary[] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [restoreY, setRestoreY] = useState<number | null>(null);

  // Coming back from a course: reopen the same level and search, and go back to the same spot.
  useEffect(() => {
    if (window.location.hash) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || "null") as { open: string | null; q: string; y: number } | null;
      if (!saved) return;
      setOpen(saved.open);
      setQ(saved.q || "");
      setRestoreY(saved.y || 0);
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    if (restoreY == null) return;
    requestAnimationFrame(() => window.scrollTo(0, restoreY));
    setRestoreY(null);
  }, [restoreY]);
  function remember() {
    try { sessionStorage.setItem(STORE, JSON.stringify({ open, q, y: window.scrollY })); } catch { /* ignore */ }
  }

  useEffect(() => {
    function openFromHash() {
      const id = window.location.hash.slice(1);
      if (!id || !sections.some((section) => section.id === id)) return;
      setQ("");
      setOpen(id);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [sections]);

  function clearSectionHash() {
    if (sections.some((section) => window.location.hash === `#${section.id}`)) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }
  const byCode = useMemo(() => {
    const map: Record<string, CourseSummary> = {};
    summaries.forEach((course) => { map[course.code] = course; });
    return map;
  }, [summaries]);

  const visibleSections = sections.map((section) => ({
    ...section,
    groups: section.groups.map((group) => ({
      ...group,
      codes: group.codes.filter((code) => {
        const course = byCode[code];
        return course && matchesQuery(q, indexText(`${course.code} ${decodeText(course.title)} ${course.program}`, group.title || section.title));
      }),
    })).filter((group) => group.codes.length),
  })).filter((section) => section.groups.length);

  return (
    <div>
      <PageHeading title="Courses" description="Open a level to see its courses." actions={
        <input value={q} onChange={(e) => { clearSectionHash(); setQ(e.target.value); }} aria-label="Search courses" placeholder="Search a course, try maths, MLT, databases" className="h-11 w-full max-w-md border border-line bg-surface px-4 text-sm shadow-sm" />
      } />
      <div className="space-y-3">
        {visibleSections.length === 0 && <p role="status" className="panel px-4 py-3 text-sm text-muted">No courses match your search.</p>}
        {visibleSections.map((section) => {
          const shown = open === section.id || !!q.trim();
          return (
            <section key={section.id} id={section.id} className="panel scroll-mt-24 overflow-hidden">
              <button type="button" className="panel-head flex w-full items-center justify-between gap-3 text-left" onClick={() => { clearSectionHash(); setOpen(shown && !q.trim() ? null : section.id); }} aria-expanded={shown}>
                <span>
                  <span className="mono text-[11px] text-muted">{section.roman}</span>
                  <span className="mt-0.5 block font-serif text-xl text-heading">{section.title}</span>
                </span>
                <span className="mono text-xs text-muted">{shown ? "Hide" : "Show"}</span>
              </button>
              {shown && section.groups.map((group) => (
                <div key={group.title || "all"} className="border-t border-line px-5 py-3">
                  {group.title && <h3 className="mb-2 text-sm text-muted">{group.title}</h3>}
                  <ul className="grid md:grid-cols-2 md:gap-x-8">
                    {group.codes.map((code) => {
                      const course = byCode[code];
                      return (
                        <li key={`${section.id}-${code}`} className="border-b border-line">
                          <Link href={`/courses/${course.stem}`} onClick={remember} className="-mx-2 flex items-baseline gap-4 rounded-md px-2 py-2.5 hover:bg-hover">
                            <span className="mono w-16 shrink-0 text-xs text-accent">{course.code}</span>
                            <span className="min-w-0 flex-1">{decodeText(course.title)}</span>
                            <span className="mono text-xs text-muted">{course.credits} cr</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}

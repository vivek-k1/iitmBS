"use client";

import { useEffect, useState } from "react";
import { norm } from "@/lib/search";
import { PageHeading } from "./page-heading";

type Row = Record<string, string> & { id?: string; name?: string; by?: string; inst?: string; weeks?: string; credits?: string; swayam?: string; type?: string; limit?: string };
type Section = { id: string; title: string; intro?: string; courses: Row[] };

export function NptelBrowser({ title, sub, handbook, term, rules, sections }: { title: string; sub: string; handbook: string; term: string; rules: string[]; sections: Section[] }) {
  const [q, setQ] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const [tab, setTab] = useState(sections[0]?.id || "");
  useEffect(() => {
    const { search, hash } = window.location;
    const params = new URLSearchParams(search);
    const legacySection = hash === "#table-2" ? "dept" : hash === "#table-3" ? "hsmg" : null;
    const section = params.get("section") || legacySection;
    setQ(params.get("q") || "");
    if (section && sections.some((item) => item.id === section)) setTab(section);
  }, [sections]);

  const tokens = norm(q).split(" ").filter(Boolean);
  const visible = sections.find((item) => item.id === tab) || sections[0];

  function rowsFor(section: Section) {
    return (section.courses || []).filter((course) => {
      if (openOnly && !course.swayam) return false;
      if (!tokens.length) return true;
      const hay = norm(`${course.id} ${course.name} ${course.by} ${course.inst} ${course.limit || ""}`).split(" ");
      return tokens.every((token) => hay.some((word) => word.startsWith(token)));
    });
  }
  const rows = rowsFor(visible);
  const elsewhere = tokens.length && !rows.length ? sections.filter((item) => item.id !== visible.id && rowsFor(item).length) : [];

  function search(value: string) {
    setQ(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set("q", value); else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  function pickTab(id: string) {
    setTab(id);
    // Keep the chosen list in the address, so a reload or a shared link opens the same list.
    const url = new URL(window.location.href);
    url.searchParams.set("section", id);
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  return (
    <div>
      <PageHeading title={title} description={<>{sub} {term}. <a href={handbook} className="text-accent underline underline-offset-2" target="_blank" rel="noreferrer">Student handbook</a></>} actions={
        <input value={q} onChange={(e) => search(e.target.value)} aria-label={`Search ${visible?.title || "NPTEL courses"}`} placeholder={`Search ${visible?.title || "NPTEL courses"}`} className="h-11 w-full max-w-md border border-line bg-surface px-4 text-sm shadow-sm" />
      } />
      <div className="flex flex-wrap items-center gap-2 border-y border-line py-2">
        {sections.map((item) => <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => pickTab(item.id)} className={`rounded-md px-2.5 py-1.5 text-sm ${tab === item.id ? "bg-hover text-accent" : "text-muted hover:bg-hover"}`}>{item.title}</button>)}
        <label className="text-sm text-muted"><input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="mr-2" />Open this term</label>
      </div>
      <details className="mt-3 text-sm text-muted">
        <summary className="cursor-pointer">Credit rules</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">{rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </details>
      <p className="mt-2 text-xs text-muted">{rows.length} {rows.length === 1 ? "course" : "courses"}</p>
      {rows.length ? (
        <ul className="panel mt-3 divide-y divide-line overflow-hidden">
          {rows.map((course) => {
            const derived = `https://nptel.ac.in/courses/${course.id}`;
            const primary = course.swayam || derived;
            return (
              <li key={`${course.id}-${course.name}`} className="relative grid gap-1 px-5 py-3 hover:bg-hover sm:grid-cols-[120px_1fr_auto]">
                <span className="mono text-xs text-accent">{course.id}</span>
                <div>
                  <a href={primary} target="_blank" rel="noreferrer" className="text-sm font-medium text-ink after:absolute after:inset-0 after:content-['']">{course.name}</a>
                  {primary !== derived && <a href={derived} target="_blank" rel="noreferrer" className="relative z-10 ml-2 text-xs text-muted hover:text-accent hover:underline">NPTEL</a>}
                  <p className="text-xs text-muted">{course.by} · {course.inst}{course.limit ? ` · ${course.limit}` : ""}</p>
                </div>
                <span className="mono text-xs text-muted">{course.weeks} wk · {course.credits} cr{course.swayam ? " · open" : ""}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="panel mt-3 px-5 py-4 text-sm text-muted">
          <p>No courses match in {visible.title}.</p>
          {elsewhere.length > 0 && (
            <p className="mt-2 flex flex-wrap items-center gap-2">
              <span>Found in</span>
              {elsewhere.map((item) => <button key={item.id} type="button" onClick={() => pickTab(item.id)} className="rounded-full border border-line px-3 py-1 text-accent hover:bg-hover">{item.title}</button>)}
            </p>
          )}
        </div>
      )}
      <nav className="sr-only" aria-hidden="true">
        {[...new Set(sections.flatMap((section) => section.courses).map((course) => course.id))].map((id) => (
          <a key={id} tabIndex={-1} href={`https://nptel.ac.in/courses/${id}`}>{id}</a>
        ))}
      </nav>
    </div>
  );
}

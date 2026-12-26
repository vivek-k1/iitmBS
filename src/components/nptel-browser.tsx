"use client";

import { useEffect, useState } from "react";
import { norm } from "@/lib/search";
import { PageHeading } from "./page-heading";

type Row = Record<string, string> & { id?: string; name?: string; by?: string; inst?: string; weeks?: string; credits?: string; swayam?: string; type?: string; limit?: string };
type Section = { id: string; title: string; intro?: string; courses: Row[] };
type View = "term" | "all";

// The handbook writes the same institute in several ways: IITK, IIT Kanpur, IIT KGP, IITKGP.
const INSTITUTES: [RegExp, string][] = [
  [/\bIIT ?KGP\b/g, "IIT Kharagpur"], [/\bIIT ?M\b/g, "IIT Madras"], [/\bIITK\b/g, "IIT Kanpur"],
  [/\bIITR\b/g, "IIT Roorkee"], [/\bIITG\b/g, "IIT Guwahati"], [/\bIITB\b/g, "IIT Bombay"],
  [/\bIITD\b/g, "IIT Delhi"], [/\bIITH\b/g, "IIT Hyderabad"], [/\bIITP\b/g, "IIT Patna"],
  [/\bIIITB\b/g, "IIIT Bangalore"], [/\bIIITD\b/g, "IIIT Delhi"], [/\bIIT\(BHU\)/g, "IIT (BHU)"],
];
const institute = (name = "") => INSTITUTES.reduce((text, [from, to]) => text.replace(from, to), name);

const GROUPS = [
  { credits: "3", title: "12 weeks, 3 credits" },
  { credits: "2", title: "8 weeks, 2 credits" },
  { credits: "1", title: "4 weeks, 1 credit" },
  { credits: "", title: "Two parts, see the handbook for the credits" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** True if the handbook only credits the course when it was completed before a date that is over when the term starts. */
function closed(limit: string | undefined, term: string) {
  const end = limit?.match(/completed (?:on or )?before (\w{3})\w* (\d{4})/);
  const start = term.match(/(\w{3})\w* to .*?(\d{4})/);
  if (!end || !start) return false;
  return Number(end[2]) * 12 + MONTHS.indexOf(end[1]) < Number(start[2]) * 12 + MONTHS.indexOf(start[1]);
}
function note(limit?: string) {
  return limit?.replace(/Also covers https:\/\/nptel\.ac\.in\/courses\/(\d+)/, "Also covers course $1");
}

const chip = (on: boolean) => `rounded-full border px-3 py-1.5 text-sm ${on ? "border-accent bg-accent text-[var(--on-accent)]" : "border-line text-muted hover:bg-hover hover:text-ink"}`;

export function NptelBrowser({ title, sub, handbook, term, rules, sections }: { title: string; sub: string; handbook: string; term: string; rules: string[]; sections: Section[] }) {
  const [q, setQ] = useState("");
  const [view, setView] = useState<View>("term");
  const [credits, setCredits] = useState("");
  const [tab, setTab] = useState(sections[0]?.id || "");

  function rowsFor(section: Section, inView: View, query: string, length = credits) {
    const tokens = norm(query).split(" ").filter(Boolean);
    return (section.courses || []).filter((course) => {
      if (inView === "term" && (!course.swayam || closed(course.limit, term))) return false;
      if (length && course.credits !== length) return false;
      if (!tokens.length) return true;
      const hay = norm(`${course.id} ${course.name} ${course.by} ${course.inst} ${institute(course.inst)}`).split(" ");
      return tokens.every((token) => hay.some((word) => word.startsWith(token)));
    }).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }

  useEffect(() => {
    const { search, hash } = window.location;
    const params = new URLSearchParams(search);
    const legacySection = hash === "#table-2" ? "dept" : hash === "#table-3" ? "hsmg" : null;
    const wanted = params.get("section") || legacySection;
    const section = sections.find((item) => item.id === wanted) || sections[0];
    const query = params.get("q") || "";
    setQ(query);
    if (section) setTab(section.id);
    // A link to a course that does not run this term opens the full list, so that the course is there.
    if (params.get("view") === "all" || (query && section && !rowsFor(section, "term", query, "").length && rowsFor(section, "all", query, "").length)) setView("all");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections]);

  const visible = sections.find((item) => item.id === tab) || sections[0];
  const rows = rowsFor(visible, view, q);
  const groups = GROUPS.map((group) => ({ ...group, rows: rows.filter((course) => (course.credits || "") === group.credits) })).filter((group) => group.rows.length);
  const elsewhere = rows.length ? [] : sections.filter((item) => item.id !== visible.id && rowsFor(item, view, q).length);
  const otherTerms = !rows.length && view === "term" && rowsFor(visible, "all", q).length > 0;

  // The search and the chosen list stay in the address, so a reload or a shared link opens the same page.
  function remember(name: string, value: string) {
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set(name, value); else url.searchParams.delete(name);
    url.hash = "";
    window.history.replaceState(null, "", url);
  }
  function search(value: string) { setQ(value); remember("q", value); }
  function pickTab(id: string) { setTab(id); remember("section", id); }
  function pickView(next: View) { setView(next); remember("view", next === "all" ? "all" : ""); }

  return (
    <div>
      <PageHeading title={title} description={sub} actions={
        <input type="search" value={q} onChange={(e) => search(e.target.value)} aria-label="Search NPTEL courses" placeholder="Search a course, teacher or institute" className="h-11 w-full border border-line bg-surface px-4 text-sm shadow-sm sm:max-w-sm" />
      } />

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="group" aria-label="Term" className="flex w-full rounded-full border border-line bg-canvas p-1 text-sm sm:w-auto">
          {([["term", term], ["all", "All listed courses"]] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => pickView(id)} className={`flex-1 whitespace-nowrap rounded-full px-4 py-1.5 ${view === id ? "bg-accent text-[var(--on-accent)]" : "text-muted hover:text-ink"}`}>{label}</button>
          ))}
        </div>
        <div role="group" aria-label="Credits" className="flex flex-wrap gap-2">
          {[["", "Any length"], ["3", "3 credits"], ["2", "2 credits"], ["1", "1 credit"]].map(([value, label]) => (
            <button key={label} type="button" aria-pressed={credits === value} onClick={() => setCredits(value)} className={chip(credits === value)}>{label}</button>
          ))}
        </div>
      </div>

      <section className="panel mt-5 overflow-hidden">
        <div className="panel-head !pb-0">
          <div role="group" aria-label="List" className="-mx-1 flex gap-x-6 gap-y-1 max-sm:flex-col">
            {sections.map((item) => (
              <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => pickTab(item.id)} className={`border-b-2 px-1 pb-2.5 text-left font-serif text-lg ${tab === item.id ? "border-accent text-heading" : "border-transparent text-muted hover:text-ink"}`}>{item.title}</button>
            ))}
          </div>
        </div>
        <div className="px-5 pb-5 pt-4">
          {visible.intro && <p className="max-w-3xl text-sm text-muted">{visible.intro} {view === "term" && "Open a course to enrol on SWAYAM."}</p>}
          <details className="mt-2 text-sm text-muted">
            <summary className="w-fit cursor-pointer text-accent">How the credits work</summary>
            <ul className="mt-2 max-w-3xl list-disc space-y-1 pl-5">{rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            <a href={handbook} target="_blank" rel="noreferrer" className="mt-2 inline-block text-accent underline underline-offset-2">Student handbook</a>
          </details>

          {groups.map((group) => (
            <div key={group.title} className="mt-6">
              <h2 className="text-lg">{group.title}</h2>
              <ul className="mt-1 grid lg:grid-cols-2 lg:gap-x-10">
                {group.rows.map((course) => {
                  const lectures = `https://nptel.ac.in/courses/${course.id}`;
                  const over = closed(course.limit, term);
                  return (
                    <li key={`${course.id}-${course.name}`} className="relative -mx-2 flex items-start gap-4 border-b border-line px-2 py-3 hover:bg-hover">
                      <div className="min-w-0 flex-1">
                        <a href={course.swayam || lectures} target="_blank" rel="noreferrer" className="font-medium text-ink after:absolute after:inset-0 after:content-['']">{course.name}</a>
                        <p className="mt-0.5 text-sm text-muted">{course.by}, {institute(course.inst)}</p>
                        {view === "all" && course.limit && <p className={`mt-0.5 text-xs ${over ? "text-[var(--amber)]" : "text-muted"}`}>{note(course.limit)}</p>}
                      </div>
                      {view === "all" && course.swayam && !over && <span className="shrink-0 pt-0.5 text-xs text-good">This term</span>}
                      {course.swayam && <a href={lectures} target="_blank" rel="noreferrer" aria-label={`Lectures of ${course.name}`} className="relative z-10 shrink-0 text-sm text-accent hover:underline">Lectures</a>}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {!rows.length && (
            <div role="status" className="mt-5 text-sm text-muted">
              <p>{view === "term" ? `Nothing in this list for ${term}.` : "Nothing found in this list."}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {elsewhere.map((item) => <button key={item.id} type="button" onClick={() => pickTab(item.id)} className={chip(false)}>See {item.title}</button>)}
                {otherTerms && <button type="button" onClick={() => pickView("all")} className={chip(false)}>See all listed courses</button>}
                {credits && <button type="button" onClick={() => setCredits("")} className={chip(false)}>See any length</button>}
              </div>
            </div>
          )}
        </div>
      </section>

      <nav className="sr-only" aria-hidden="true">
        {[...new Set(sections.flatMap((section) => section.courses).map((course) => course.id))].map((id) => (
          <a key={id} tabIndex={-1} href={`https://nptel.ac.in/courses/${id}`}>{id}</a>
        ))}
      </nav>
    </div>
  );
}

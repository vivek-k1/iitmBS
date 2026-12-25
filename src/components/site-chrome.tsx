"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, ChevronDown, Flower2, Menu, Moon, Search, Sun, X } from "lucide-react";
import { THEMES, useTheme, type Theme } from "./theme-provider";
import { useCompanion } from "./companion-provider";
import { FestiveFooter } from "./festive-footer";
import type { SearchCourse } from "@/lib/types";
import { indexText, lectureMatches, matchesQuery, norm } from "@/lib/search";
import { browserClient } from "@/lib/supabase";

const TOOLS = [
  { href: "/tools/calculator", label: "Grade calculator" },
  { href: "/tools/planner", label: "Degree planner" },
  { href: "/tools/my-term", label: "My courses" },
  { href: "/tools/nptel", label: "NPTEL courses" },
];
const ABOUT = [
  { href: "/about/contributors", label: "Contributors" },
  { href: "/about/updates", label: "Updates" },
];

const ICONS = { paper: BookOpen, light: Sun, dark: Moon, pink: Flower2 } as const;

function current(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function ThemeSwitch({ compact }: { compact: boolean }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const icon = (id: Theme) => {
    const Icon = ICONS[id];
    return <Icon className="h-4 w-4 shrink-0" />;
  };
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-label="Colour theme" aria-haspopup="menu" aria-expanded={open} title="Colour theme" onClick={() => setOpen((v) => !v)} className={`flex items-center justify-center gap-1 rounded-full border border-line bg-surface text-muted hover:bg-hover hover:text-ink ${compact ? "h-8 px-2.5" : "size-11 sm:w-auto sm:px-2.5"}`}>
        {icon(theme)}
        <ChevronDown className={`h-3 w-3 text-muted hidden sm:block`} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-40 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
          {THEMES.map((t) => (
            <button key={t.id} type="button" role="menuitemradio" aria-checked={theme === t.id} onClick={() => { setTheme(t.id); setOpen(false); }} className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-hover ${theme === t.id ? "text-accent" : ""}`}>
              {icon(t.id)}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type NavSection = { id: string; title: string };

function NavDisclosure({ href, label, title, items, active, samePage, mobile, open, onOpen, onSelect }: {
  href?: string;
  label: string;
  title: string;
  items: { href: string; label: string }[];
  active?: boolean;
  samePage?: boolean;
  mobile?: boolean;
  open: boolean;
  onOpen: (open: boolean) => void;
  onSelect: () => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const clicked = useRef(false);

  useEffect(() => {
    if (!open) {
      clicked.current = false;
      return;
    }
    function dismiss(event: PointerEvent) {
      if (root.current?.getClientRects().length && !root.current.contains(event.target as Node)) onOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || !root.current?.getClientRects().length) return;
      if (root.current.contains(document.activeElement)) trigger.current?.focus();
      onOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open, onOpen]);

  return (
    <div
      ref={root}
      className="relative"
      onPointerEnter={(event) => { if (!mobile && event.pointerType === "mouse") onOpen(true); }}
      onPointerLeave={(event) => {
        if (!mobile && event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) onOpen(false);
      }}
      onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onOpen(false); }}
    >
      <div className={`flex items-stretch rounded-md ${active ? "text-accent" : "text-muted"} ${open ? "bg-hover" : ""}`}>
        {href && <Link href={href} aria-current={samePage ? "page" : undefined} onClick={onSelect} className={mobile ? "flex-1 rounded-l-md py-2.5 hover:text-ink" : "whitespace-nowrap rounded-l-md py-1.5 pl-2.5 pr-1 text-sm hover:bg-hover hover:text-ink"}>{label}</Link>}
        <button
          ref={trigger}
          type="button"
          aria-label={title}
          aria-expanded={open}
          aria-controls={id}
          className={`flex items-center gap-1.5 hover:bg-hover hover:text-ink ${href ? "justify-center rounded-r-md px-2" : mobile ? "w-full justify-between rounded-md" : "justify-center rounded-md px-2.5 py-1.5 text-sm"} ${mobile ? "min-h-11 min-w-11" : ""}`}
          onClick={(event) => {
            const mouse = event.nativeEvent instanceof PointerEvent && event.nativeEvent.pointerType === "mouse";
            const next = !open || (!mobile && mouse && !clicked.current);
            clicked.current = next;
            onOpen(next);
          }}
        >
          {!href && label}
          <ChevronDown aria-hidden="true" className={`size-3.5 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      <ul
        id={id}
        hidden={!open}
        className={mobile
          ? "mb-1 ml-2 border-l border-line pl-2"
          : "absolute left-0 top-full z-30 max-h-[min(70vh,24rem)] w-64 overflow-y-auto rounded-xl border border-line bg-surface p-1.5 shadow-lg"}
      >
        {items.map((item) => {
          const className = `block rounded-md px-2.5 text-sm text-ink hover:bg-hover hover:text-accent ${mobile ? "py-3" : "py-2"}`;
          return (
            <li key={item.href}>
              {item.href.startsWith("#")
                ? <a href={item.href} className={className} onClick={onSelect}>{item.label}</a>
                : <Link href={item.href} className={className} onClick={onSelect}>{item.label}</Link>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Navbar({ courseSections, linkSections }: { courseSections: NavSection[]; linkSections: NavSection[] }) {
  const path = usePathname();
  const { user, profile, signIn, signOut, enabled } = useCompanion();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  // A course page gets its own slim bar: a way back, the course title and tabs, and sign-in.
  const compact = /^\/courses\/[^/]+\/?$/.test(path);
  const homeWide = path === "/" || path === "";
  const [back, setBack] = useState(false);
  const backRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!back) return;
    const away = (e: MouseEvent) => { if (backRef.current && !backRef.current.contains(e.target as Node)) setBack(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setBack(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [back]);
  useEffect(() => { setBack(false); }, [path]);
  useEffect(() => {
    document.documentElement.style.setProperty("--nav-h", compact ? "3rem" : "4.25rem");
    (window as unknown as { __companionCompact?: boolean }).__companionCompact = compact;
    window.dispatchEvent(new CustomEvent("companion-compact", { detail: compact }));
    if (compact) { setMenu(false); }
  }, [compact]);
  useEffect(() => {
    if (!menu) return;
    const away = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [menu]);
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const name = profile?.display_name || user?.user_metadata?.full_name || user?.email || "";
  const initials = String(name).trim().split(/\s+/).map((w: string) => w[0]).slice(0, 2).join("").toUpperCase() || "Me";
  const sectionMenus = [
    { href: "/courses", label: "Courses", title: "Show course levels", sections: courseSections },
    { href: "/about/links", label: "Important links", title: "Show link categories", sections: linkSections },
  ];

  function sectionNav(item: (typeof sectionMenus)[number], inDrawer = false) {
    const samePage = path.replace(/\/$/, "") === item.href;
    return (
      <NavDisclosure
        key={item.href}
        href={item.href}
        label={item.label}
        title={item.title}
        items={item.sections.map((section) => ({
          label: section.title, href: `${samePage ? "" : item.href}#${section.id}`,
        }))}
        active={current(path, item.href)}
        samePage={samePage}
        mobile={inDrawer}
        open={open === item.href}
        onOpen={(next) => setOpen((selected) => next ? item.href : selected === item.href ? null : selected)}
        onSelect={() => { setOpen(null); if (inDrawer) setMobile(false); }}
      />
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b-2 border-accent/40 bg-bar shadow-sm">
      <div className={`mx-auto flex items-center gap-1 sm:gap-3 ${compact ? "h-12 max-w-6xl px-3 sm:px-6 xl:max-w-[80rem]" : homeWide ? "h-[4.25rem] max-w-[1680px] px-2 sm:px-8 xl:px-12" : "h-[4.25rem] max-w-[84rem] px-2 sm:px-6"}`}>
        {compact ? (
          <div className="relative shrink-0" ref={backRef}>
            <button type="button" aria-label="Course navigation" aria-haspopup="menu" aria-expanded={back} onClick={() => setBack((v) => !v)} className="flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-1.5 text-sm text-ink hover:bg-hover sm:px-3">
              <ArrowLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Courses</span> <ChevronDown className="h-3 w-3 text-muted" />
            </button>
            {back && (
              <div role="menu" className="absolute left-0 top-full z-50 mt-2 w-48 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
                <Link role="menuitem" href="/tools/my-term" className="block rounded-md px-2 py-1.5 text-sm hover:bg-hover">My courses</Link>
                <Link role="menuitem" href="/courses" className="block rounded-md px-2 py-1.5 text-sm hover:bg-hover">All courses</Link>
                <Link role="menuitem" href="/" className="block rounded-md px-2 py-1.5 text-sm hover:bg-hover">Home</Link>
              </div>
            )}
          </div>
        ) : null}
        {compact && <div id="nav-course-slot" className="flex min-w-0 flex-1 items-center" />}
        {compact ? null : (
          <Link href="/" aria-label="IITMBS, home" className="flex min-w-0 flex-1 items-center xl:flex-none">
            <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/logo.png`} alt="IITMBS" className="h-11 w-56 max-w-full object-contain object-left sm:h-12 xl:w-36 min-[1440px]:w-56" />
          </Link>
        )}
        <nav className={`hidden shrink-0 items-center gap-1 ${compact ? "" : "xl:flex"}`}>
          {user && <Link href="/dashboard" aria-current={current(path, "/dashboard") ? "page" : undefined} className={`rounded-md px-2.5 py-1.5 text-sm ${current(path, "/dashboard") ? "text-accent" : "text-muted hover:bg-hover hover:text-ink"}`}>My dashboard</Link>}
          {sectionNav(sectionMenus[0])}
          <Link href="/practice" aria-current={current(path, "/practice") ? "page" : undefined} className={`rounded-md px-2.5 py-1.5 text-sm ${current(path, "/practice") ? "text-accent" : "text-muted hover:bg-hover hover:text-ink"}`}>PYQ practice</Link>
          {sectionNav(sectionMenus[1])}
          <Link href="/scam-alert" className={`rounded-md px-2.5 py-1.5 text-sm ${current(path, "/scam-alert") ? "text-accent" : "text-muted hover:bg-hover hover:text-ink"}`}>Scam alert</Link>
          <NavDisclosure
            label="Tools"
            title="Tools"
            items={TOOLS}
            active={current(path, "/tools")}
            open={open === "tools"}
            onOpen={(next) => setOpen((selected) => next ? "tools" : selected === "tools" ? null : selected)}
            onSelect={() => setOpen(null)}
          />
          <NavDisclosure
            label="About"
            title="About"
            items={ABOUT}
            active={ABOUT.some((item) => current(path, item.href))}
            open={open === "about"}
            onOpen={(next) => setOpen((selected) => next ? "about" : selected === "about" ? null : selected)}
            onSelect={() => setOpen(null)}
          />
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
          {!compact && <button type="button" aria-label="Search" onClick={() => { setMobile(false); setOpen(null); window.dispatchEvent(new Event("companion-palette")); }} className="flex size-11 items-center justify-center gap-2 rounded-full border border-line bg-surface text-sm text-muted shadow-sm hover:bg-hover sm:w-44 sm:px-3 md:w-60 xl:w-auto min-[1440px]:w-60">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline xl:hidden min-[1440px]:inline">Search site</span>
            <span className="hidden xl:inline min-[1440px]:hidden">Search</span>
          </button>}
          <ThemeSwitch compact={compact} />
          {enabled && (user ? (
            <div className="relative" ref={menuRef}>
              <button type="button" aria-haspopup="menu" aria-expanded={menu} title={name} onClick={() => setMenu((v) => !v)} className="mono flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-xs hover:bg-hover">{initials}</button>
              {menu && (
                <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-line bg-surface p-1.5 text-left shadow-lg">
                  <div className="border-b border-line px-2 pb-2 pt-1">
                    <div className="truncate text-sm font-medium text-heading">{name}</div>
                    {user.email && user.email !== name && <div className="truncate text-xs text-muted">{user.email}</div>}
                  </div>
                  <Link role="menuitem" href="/dashboard" className="mt-1 block rounded-md px-2 py-1.5 text-sm hover:bg-hover" onClick={() => setMenu(false)}>My dashboard</Link>
                  <Link role="menuitem" href="/account" className="block rounded-md px-2 py-1.5 text-sm hover:bg-hover" onClick={() => setMenu(false)}>My account</Link>
                  <button type="button" role="menuitem" className="block w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-hover" onClick={() => { setMenu(false); signOut(); }}>Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" onClick={signIn} className={`rounded-full bg-accent py-1.5 text-sm shadow-sm ${compact ? "px-2 sm:px-4" : "min-h-11 whitespace-nowrap px-2.5 sm:px-4"}`} style={{ color: "var(--on-accent)" }}>Sign in</button>
          ))}
          <button type="button" className={`grid size-11 place-items-center rounded-md hover:bg-hover xl:hidden ${compact ? "hidden" : ""}`} aria-label="Menu" aria-expanded={mobile} onClick={() => { setOpen(null); setMobile((v) => !v); }}>
            {mobile ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {mobile && !compact && (
        <nav aria-label="Mobile navigation" className="max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain border-t border-line px-4 py-2 xl:hidden">
          {user && <Link href="/dashboard" aria-current={current(path, "/dashboard") ? "page" : undefined} className="block py-2.5" onClick={() => setMobile(false)}>My dashboard</Link>}
          {sectionNav(sectionMenus[0], true)}
          <Link href="/practice" aria-current={current(path, "/practice") ? "page" : undefined} className="block py-2.5" onClick={() => setMobile(false)}>PYQ practice</Link>
          {sectionNav(sectionMenus[1], true)}
          <Link href="/scam-alert" className="block py-2.5" onClick={() => setMobile(false)}>Scam alert</Link>
          {[{ label: "Tools", items: TOOLS }, { label: "About", items: ABOUT }].map(({ label, items }) => (
            <NavDisclosure key={label} mobile label={label} title={label} items={items} open={open === label}
              onOpen={(next) => setOpen(next ? label : null)}
              onSelect={() => { setOpen(null); setMobile(false); }}
            />
          ))}
        </nav>
      )}
    </header>
  );
}

export function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<SearchCourse[] | null>(null);
  const router = useRouter();

  useEffect(() => {
    const show = () => {
      if (!dialog.current || dialog.current.open) return;
      dialog.current.showModal();
      input.current?.focus();
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("companion-palette", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("companion-palette", show);
    };
  }, []);

  useEffect(() => {
    if (!open || index) return;
    import("../../data/search-index.json").then((mod) => setIndex(mod.default as SearchCourse[])).catch(() => setIndex([]));
  }, [open, index]);

  const results = useMemo(() => {
    const query = norm(q);
    const pages = [
      { href: "/", label: "Home" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/courses", label: "All courses" },
      { href: "/about/links", label: "Important links" },
      ...TOOLS,
      ...ABOUT,
      { href: "/account", label: "Account" },
      { href: "/scam-alert", label: "Scam alert" },
    ].filter((item) => matchesQuery(query, indexText(item.label))).slice(0, 6);
    const courses = (index || []).filter((course) => matchesQuery(query, indexText(`${course.c} ${course.t}`))).slice(0, 8);
    return [
      ...pages.map((item) => ({ href: item.href, title: item.label, label: "Page" })),
      ...courses.map((course) => ({ href: `/courses/${course.stem}`, title: course.t, label: course.c })),
      ...lectureMatches(query, index || []),
    ];
  }, [q, index]);

  const selected = Math.min(active, Math.max(0, results.length - 1));
  function go(href: string) {
    dialog.current?.close();
    router.push(href);
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Site search"
      className="fixed inset-x-4 bottom-auto top-[min(12dvh,5rem)] mx-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-black/50"
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onClose={() => { setOpen(false); setQ(""); setActive(0); }}
    >
      <form className="flex items-center gap-2 border-b border-line px-3" onSubmit={(event) => {
        event.preventDefault();
        if (results[selected]) go(results[selected].href);
      }}>
        <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
        <input
          ref={input}
          value={q}
          aria-label="Search courses, lectures and pages"
          placeholder="Courses, lectures and pages"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls="site-search-results"
          aria-activedescendant={results.length ? `site-search-option-${selected}` : undefined}
          className="h-12 min-w-0 flex-1 bg-transparent outline-none"
          onChange={(event) => { setQ(event.target.value); setActive(0); }}
          onKeyDown={(event) => {
            if ((event.key !== "ArrowDown" && event.key !== "ArrowUp") || !results.length) return;
            event.preventDefault();
            const next = (selected + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
            setActive(next);
            document.getElementById(`site-search-option-${next}`)?.scrollIntoView({ block: "nearest" });
          }}
        />
        <button type="button" aria-label="Close search" className="grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-hover" onClick={() => dialog.current?.close()}>
          <X aria-hidden="true" className="size-4" />
        </button>
      </form>
      <div id="site-search-results" role="listbox" tabIndex={-1} aria-label="Search results" className="max-h-[min(60dvh,24rem)] overflow-auto overscroll-contain p-1">
        {results.map((item, i) => (
          <button
            key={item.href + item.title}
            id={`site-search-option-${i}`}
            type="button"
            role="option"
            aria-selected={i === selected}
            tabIndex={-1}
            onClick={() => go(item.href)}
            className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-hover ${i === selected ? "bg-hover" : ""}`}
          >
            <span className="mono w-24 shrink-0 text-xs text-accent">{item.label}</span>
            <span className="min-w-0 break-words">{item.title}</span>
          </button>
        ))}
      </div>
      {!results.length && <p role="status" className="px-4 pb-4 text-sm text-muted">{index ? "No matches." : "Loading courses and lectures…"}</p>}
    </dialog>
  );
}

function visitorId() {
  const key = "companion-visitor";
  try {
    const existing = localStorage.getItem(key) || "";
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(existing)) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return "";
  }
}

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/practice", label: "PYQ practice" },
  { href: "/about/links", label: "Important links" },
  { href: "/tools/my-term", label: "My courses" },
  { href: "/tools/planner", label: "Degree planner" },
  { href: "/scam-alert", label: "Scam alert" },
  { href: "/tools/calculator", label: "Grade calculator" },
  { href: "/tools/nptel", label: "NPTEL courses" },
  { href: "/about/contributors", label: "Contributors" },
  { href: "/about/updates", label: "Updates" },
];

/** The course a page is about: a course page, or its papers and sessions in PYQ. The database counts a visitor once per course and day. */
function courseOf(path: string) {
  const params = new URLSearchParams(window.location.search);
  const text = path.match(/^\/courses\/([a-z0-9]+)\/?$/i)?.[1]
    || (path.startsWith("/practice") ? params.get("code") || (params.get("paper") || "").match(/(?:^|[^a-z0-9])([a-z]{2,3}\d{4}p?)(?![a-z0-9])/i)?.[1] : "") || "";
  return /^[A-Z]{2,3}[0-9]{4}P?$/.test(text.toUpperCase()) ? text.toUpperCase() : null;
}

function footerCurrent(path: string, href: string) {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

export function Footer({ inline = false }: { inline?: boolean }) {
  const path = usePathname();
  const onCourse = /^\/courses\/[^/]+\/?$/.test(path);
  const homeWide = path === "/" || path === "";
  const [totals, setTotals] = useState<{ visitors: number; visits: number } | null>(null);

  useEffect(() => {
    if (inline) return;
    const client = browserClient();
    const visitor = visitorId();
    if (!client || !visitor) return;
    let stop = false;
    const record = (course: string | null) => client.rpc("record_traffic", { p_visitor: visitor, p_course: course, p_full: false }).then(({ data }) => {
      if (stop || !data) return;
      setTotals({ visitors: data.visitors || 0, visits: data.visits || 0 });
      window.dispatchEvent(new CustomEvent("companion-traffic", { detail: { ...data, course } }));
    });
    const onOpen = (event: Event) => void record((event as CustomEvent<string>).detail);
    void record(courseOf(path));
    window.addEventListener("companion-course-open", onOpen);
    return () => { stop = true; window.removeEventListener("companion-course-open", onOpen); };
  }, [path, inline]);

  return (
    inline ? (
    <footer className="mt-6 hidden lg:block">
      <FestiveFooter />
      <div className="rounded-xl border border-accent/25 bg-surface px-4 py-2.5">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <p className="font-serif text-base leading-none text-ink">IITMBS</p>
          <p className="text-xs text-muted">Built and kept by Vikash & Vivek</p>
        </div>
        <nav className="-ml-2 mt-1 flex flex-wrap gap-x-0.5" aria-label="Site">
          {FOOTER_LINKS.map((item) => {
            const on = footerCurrent(path, item.href);
            return (
              <Link key={item.href} href={item.href} className={`whitespace-nowrap rounded-md px-2 py-1 text-xs ${on ? "bg-accent/15 font-medium text-accent" : "text-ink hover:bg-hover"}`} aria-current={on ? "page" : undefined}>{item.label}</Link>
            );
          })}
        </nav>
      </div>
    </footer>
    ) : (
    <footer className={`mx-auto mb-6 mt-12 ${homeWide ? "max-w-[1680px] px-4 sm:px-8 lg:px-12" : "max-w-6xl px-4 sm:px-6"} ${onCourse ? "lg:hidden" : ""}`}>
      <FestiveFooter />
      <div className="rounded-2xl border border-accent/25 bg-surface px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <div>
              <p className="font-serif text-xl leading-none text-heading">IITMBS</p>
              <p className="mt-1 text-xs text-muted">Built and kept by Vikash & Vivek</p>
            </div>
            {totals && (
              <div className="flex gap-2">
                {([[totals.visitors, "visitors"], [totals.visits, "visits"]] as const).map(([n, label]) => (
                  <p key={label} className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-center leading-tight">
                    <span className="block font-serif text-base text-ink">{n.toLocaleString("en-IN")}</span>
                    <span className="block text-[9px] tracking-[0.12em] text-muted">{label.toUpperCase()}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
          <nav className="-mx-2 grid grid-cols-2 gap-x-1 gap-y-0.5 sm:grid-cols-3 md:grid-cols-5 lg:w-[38rem]" aria-label="Site">
            {FOOTER_LINKS.map((item) => {
              const on = footerCurrent(path, item.href);
              return (
                <Link key={item.href} href={item.href} className={`whitespace-nowrap rounded-md px-2.5 py-1 text-sm ${on ? "bg-accent/15 font-medium text-accent" : "text-ink hover:bg-hover"}`} aria-current={on ? "page" : undefined}>{item.label}</Link>
              );
            })}
          </nav>
        </div>
      </div>
    </footer>
    )
  );
}

export function SyncMark() {
  const { sync, enabled, user } = useCompanion();
  const label = !enabled || !user ? "Local only" : sync === "synced" ? "Synced" : "Syncing";
  return <span className="mono text-[11px] text-muted">{label}</span>;
}

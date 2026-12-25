import type { ReactNode } from "react";

export function PageHeading({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1>{title}</h1>
        {description && <div className="mt-1 max-w-2xl text-sm text-muted">{description}</div>}
      </div>
      {actions}
    </header>
  );
}

export function TermSource({ term, href, label }: { term: string; href: string; label: string }) {
  return (
    <span className="inline-flex max-w-full flex-wrap items-baseline gap-x-1.5 text-xs text-muted">
      <span>{term}</span>
      <span aria-hidden="true">·</span>
      <a href={href} target="_blank" rel="noreferrer" className="-my-1.5 inline-block py-1.5 text-accent underline underline-offset-2">{label}</a>
    </span>
  );
}

export function SectionLinks({ label, items, wrap = false }: { label: string; items: { href: string; label: string }[]; wrap?: boolean }) {
  return (
    <nav aria-label={label} className="min-w-0 border-y border-line py-1.5">
      <ul className={`flex items-center gap-1 ${wrap ? "flex-wrap" : "overflow-x-auto sm:flex-wrap"}`}>
        {items.map((item) => (
          <li key={item.href} className="shrink-0">
            <a href={item.href} className="block rounded-md px-2.5 py-1.5 text-sm text-muted hover:bg-hover hover:text-ink focus-visible:-outline-offset-2">{item.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

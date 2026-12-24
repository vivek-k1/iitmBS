"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { norm } from "@/lib/search";
import type { ScamProvider } from "@/lib/types";

export function ScamProviderList({ providers }: { providers: ScamProvider[] }) {
  const [query, setQuery] = useState("");
  const index = useMemo(() => providers.map((provider) => ({
    provider,
    name: norm(provider.name).replaceAll(" ", ""),
    words: norm([provider.name, provider.hosts, ...(provider.platforms || [])].join(" ")).split(" "),
  })), [providers]);
  const tokens = norm(query).split(" ").filter(Boolean);
  const compact = tokens.join("");
  const matches = index.filter(({ name, words }) =>
    tokens.every((token) => words.some((word) => word.startsWith(token))) ||
    (compact.length >= 3 && name.includes(compact)),
  );

  return (
    <div className="mt-4">
      <label htmlFor="scam-provider-search" className="text-sm font-medium">Search providers</label>
      <div className="relative mt-1.5">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          id="scam-provider-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Provider, claimed host or platform"
          className="min-h-11 w-full border border-line pl-10 pr-3 text-sm sm:max-w-sm"
        />
      </div>
      <p className="sr-only" role="status">{matches.length} {matches.length === 1 ? "provider matches" : "providers match"}</p>
      {matches.length ? (
        <ul className="panel mt-4 divide-y divide-line px-4 sm:px-5">
          {matches.map(({ provider }) => (
            <li key={provider.name} className="grid gap-1 px-0.5 py-3.5 sm:grid-cols-[minmax(0,1fr)_2fr] sm:gap-4">
              <p className="break-words font-medium text-heading">{provider.name}</p>
              <div className="min-w-0 space-y-1 break-words text-sm text-muted">
                {provider.hosts && <p><span className="font-medium text-ink">Claimed hosts</span> · {provider.hosts}</p>}
                {!!provider.platforms?.length && <p><span className="font-medium text-ink">Seen on</span> · {provider.platforms.join(", ")}</p>}
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="panel mt-4 px-4 py-4 text-sm text-muted">No providers on this list match your search.</p>}
    </div>
  );
}

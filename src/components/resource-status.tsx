"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loginBadge } from "@/lib/badges";
import { browserClient } from "@/lib/supabase";

const EMPTY = new Set<string>();
const ReportedLinks = createContext<ReadonlySet<string>>(EMPTY);

export function ResourceStatusProvider({ urls, children }: { urls: string[]; children: ReactNode }) {
  const [reported, setReported] = useState<ReadonlySet<string>>(EMPTY);
  const request = JSON.stringify([...new Set(urls.filter((url) => /^https?:\/\//i.test(url)))]);
  useEffect(() => {
    const client = browserClient();
    const links: string[] = JSON.parse(request);
    if (!client || !links.length) return;
    let active = true;
    const batches = Array.from({ length: Math.ceil(links.length / 100) }, (_, index) => links.slice(index * 100, (index + 1) * 100));
    Promise.all(batches.map(async (p_urls) => {
      const { data } = await client.rpc("reported_resource_links", { p_urls });
      return Array.isArray(data) ? p_urls.filter((url) => data.includes(url)) : [];
    })).then((matches) => {
      if (active) setReported(new Set(matches.flat()));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [request]);
  return <ReportedLinks.Provider value={reported}>{children}</ReportedLinks.Provider>;
}

export function ResourceStatus({ url, auth }: { url: string; auth?: string }) {
  const reported = useContext(ReportedLinks).has(url);
  const login = loginBadge({ url, auth });
  if (!reported && !login) return null;
  return (
    <span className="inline-flex flex-wrap gap-1 text-[11px] leading-5">
      {login && <span className="rounded-full bg-canvas px-2 text-muted">{login}</span>}
      {reported && <span className="rounded-full border border-line px-2 text-[var(--amber)]">Reported broken</span>}
    </span>
  );
}

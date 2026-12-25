import { asset } from "@/lib/utils";

/** Remote root that mirrors `public/pyq` (papers/, assets/, catalog.json). */
export function pyqDataBase() {
  return (process.env.NEXT_PUBLIC_PYQ_DATA_URL || "").replace(/\/$/, "");
}

/**
 * Resolve a PYQ path. Accepts `pyq/papers/…`, `/pyq/assets/…`, or `papers/…`.
 * When NEXT_PUBLIC_PYQ_DATA_URL is set, files load from that host instead of the site.
 */
export function pyqAsset(path: string) {
  let relative = path.trim();
  if (!relative) return asset("/pyq/");
  if (relative.startsWith("/")) relative = relative.slice(1);
  if (!relative.startsWith("pyq/")) relative = `pyq/${relative}`;

  const remote = pyqDataBase();
  if (remote) return `${remote}/${relative.replace(/^pyq\//, "")}`;
  return asset(`/${relative}`);
}

/**
 * catalog.json always loads from the site's own origin, never from
 * NEXT_PUBLIC_PYQ_DATA_URL. R2's free *.r2.dev domain has no CDN acceleration
 * (Cloudflare's own docs say it isn't meant for production traffic) and was
 * taking 6–17s for this one file; the site's own GitHub Pages origin serves
 * it fast. Papers and assets stay on R2 — they're the heavy, per-file reads
 * R2 is actually for.
 */
export function pyqCatalogUrl() {
  return asset("/pyq/catalog.json");
}

import type { SupabaseClient } from "@supabase/supabase-js";

/** 332760 seconds become "92h 26m". */
export function formatHm(seconds: number) {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  return `${Math.floor(minutes / 60).toLocaleString("en-IN")}h ${String(minutes % 60).padStart(2, "0")}m`;
}

/**
 * Counts the seconds this visitor spends on the site: the tab just needs to be
 * open and visible — idle or active, doesn't matter. Reports every tick (~5s),
 * when the tab is hidden, when it's closed, and when it stops, so even a few
 * seconds on the site gets counted.
 */
export function startPyqTimer(client: SupabaseClient, visitor: string, onTotal: (seconds: number) => void) {
  let lastTick = Date.now();
  let pending = 0;
  let closed = false;
  const tick = () => {
    const now = Date.now();
    const elapsed = Math.round((now - lastTick) / 1000);
    lastTick = now;
    if (document.visibilityState === "visible") pending += elapsed;
  };
  const send = () => {
    tick();
    const seconds = pending;
    if (!seconds) return;
    pending = 0;
    client.rpc("record_pyq_time", { p_visitor: visitor, p_seconds: seconds }).then(({ data }) => {
      if (!closed && typeof data === "number") onTotal(data);
    });
  };
  const timer = window.setInterval(() => {
    tick();
    if (pending > 0) send();
  }, 5000);
  const onHide = () => { if (document.visibilityState === "hidden") send(); };
  document.addEventListener("visibilitychange", onHide);
  window.addEventListener("pagehide", send);
  return () => {
    closed = true;
    window.clearInterval(timer);
    send();
    document.removeEventListener("visibilitychange", onHide);
    window.removeEventListener("pagehide", send);
  };
}

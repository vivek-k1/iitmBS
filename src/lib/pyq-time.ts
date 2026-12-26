import type { SupabaseClient } from "@supabase/supabase-js";

/** 332760 seconds become "92h 26m". */
export function formatHm(seconds: number) {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  return `${Math.floor(minutes / 60).toLocaleString("en-IN")}h ${String(minutes % 60).padStart(2, "0")}m`;
}

const ACTIVITY = ["pointerdown", "keydown", "scroll", "touchstart", "wheel"] as const;

/**
 * Counts the seconds this visitor really spends on the site: the tab is in front,
 * the window has focus and the person did something in the last 2 minutes.
 * It reports once a minute, when the tab is hidden and when it stops.
 */
export function startPyqTimer(client: SupabaseClient, visitor: string, onTotal: (seconds: number) => void) {
  let lastAction = Date.now();
  let pending = 0;
  let closed = false;
  const touch = () => { lastAction = Date.now(); };
  const send = () => {
    const seconds = pending;
    if (!seconds) return;
    pending = 0;
    client.rpc("record_pyq_time", { p_visitor: visitor, p_seconds: seconds }).then(({ data }) => {
      if (!closed && typeof data === "number") onTotal(data);
    });
  };
  const timer = window.setInterval(() => {
    if (document.visibilityState === "visible" && document.hasFocus() && Date.now() - lastAction < 120_000) pending += 5;
    if (pending >= 60) send();
  }, 5000);
  const onHide = () => { if (document.visibilityState === "hidden") send(); };
  ACTIVITY.forEach((name) => window.addEventListener(name, touch, { passive: true }));
  document.addEventListener("visibilitychange", onHide);
  return () => {
    closed = true;
    window.clearInterval(timer);
    send();
    ACTIVITY.forEach((name) => window.removeEventListener(name, touch));
    document.removeEventListener("visibilitychange", onHide);
  };
}

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { FestiveScene } from "@/lib/festive-scene";

const PAUSED = "iitmbs-festive-paused";
/** 24 December to 1 January, by the visitor's own clock. Outside these days nothing is shown or loaded. */
function inSeason(now = new Date()) {
  const month = now.getMonth(), day = now.getDate();
  return (month === 11 && day >= 24) || (month === 0 && day === 1);
}
/** "Merry Christmas" or "Happy New Year" on the festive days, otherwise empty. */
export function festiveGreeting(now = new Date()) {
  return !inSeason(now) ? "" : now.getMonth() === 0 || now.getDate() > 26 ? "Happy New Year" : "Merry Christmas";
}
const stored = () => { try { return localStorage.getItem(PAUSED); } catch { return null; } };

/** Christmas on top of the footer: Santa plays with a snowman and throws snow up over the page. */
export function FestiveFooter() {
  const path = usePathname();
  // Not under an open paper, and no snow over the page where people fill something in.
  const away = path.startsWith("/practice/session"), calm = /^\/(practice|dashboard|tools|account|moderate|admin)/.test(path);
  const [show, setShow] = useState(false);
  const [paused, setPaused] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<FestiveScene | null>(null);
  const pausedNow = useRef(false), seen = useRef(false);

  useEffect(() => {
    if (!inSeason()) return;
    const choice = stored(), still = choice ? choice === "1" : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pausedNow.current = still;
    setPaused(still);
    setShow(true);
  }, []);

  useEffect(() => {
    const node = canvas.current, strip = stage.current;
    if (!show || !node || !strip) return;
    let gone = false, loading = false;
    const update = () => { if (seen.current && !document.hidden && !pausedNow.current) scene.current?.play(); else scene.current?.pause(); };
    // The 3D code loads only when someone scrolls near the footer, and it rests while out of view.
    const watch = new IntersectionObserver(([entry]) => {
      seen.current = entry.isIntersecting;
      if (seen.current && !loading) {
        loading = true;
        import("@/lib/festive-scene").then(({ createScene }) => {
          if (gone) return;
          scene.current = createScene(node, strip, () => setShow(false), calm);
          if (!scene.current) setShow(false);
          update();
        }).catch(() => setShow(false));
      }
      update();
    }, { rootMargin: "60px" });
    const size = new ResizeObserver(() => scene.current?.resize());
    const lost = () => setShow(false);
    watch.observe(strip); size.observe(node);
    document.addEventListener("visibilitychange", update);
    node.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true; watch.disconnect(); size.disconnect();
      document.removeEventListener("visibilitychange", update);
      node.removeEventListener("webglcontextlost", lost);
      scene.current?.destroy(); scene.current = null;
    };
  }, [show, away, calm]);

  if (!show || away) return null;
  const toggle = () => {
    const next = !paused;
    pausedNow.current = next;
    setPaused(next);
    try { localStorage.setItem(PAUSED, next ? "1" : "0"); } catch { /* Kept for this visit only. */ }
    if (next) scene.current?.pause(); else if (seen.current) scene.current?.play();
  };
  return (
    <div ref={stage} onClick={() => scene.current?.jump()} title="Tap to make Santa jump" className="relative h-40 cursor-pointer sm:h-52 print:hidden">
      {/* Clear, and taller than the strip, so the thrown snow can fly up over the page. It never takes a tap. */}
      <canvas ref={canvas} role="img" aria-label="Santa plays with a snowman between snowy trees and throws snow into the air" className="pointer-events-none absolute bottom-0 left-0 z-10 h-[92vh] w-full" />
      <button type="button" onClick={(event) => { event.stopPropagation(); toggle(); }} aria-label={paused ? "Play the animation" : "Pause the animation"} className="absolute -top-2 right-0 z-20 grid h-8 w-8 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink">
        {paused ? <Play className="h-3.5 w-3.5" aria-hidden /> : <Pause className="h-3.5 w-3.5" aria-hidden />}
      </button>
    </div>
  );
}

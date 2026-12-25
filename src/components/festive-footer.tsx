"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { FestiveScene } from "@/lib/festive-scene";

const PAUSED = "iitmbs-festive-paused";
/** 24 December to 1 January, by the visitor's own clock. Outside these days nothing is shown or loaded. */
function inSeason(now = new Date()) {
  const month = now.getMonth(), day = now.getDate();
  return (month === 11 && day >= 24) || (month === 0 && day === 1);
}
const stored = () => { try { return localStorage.getItem(PAUSED); } catch { return null; } };

/** Christmas above the footer: Santa runs, slides and throws snowballs in falling snow. */
export function FestiveFooter() {
  const [show, setShow] = useState(false);
  const [paused, setPaused] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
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
    const node = canvas.current;
    if (!show || !node) return;
    let gone = false, loading = false;
    const update = () => { if (seen.current && !document.hidden && !pausedNow.current) scene.current?.play(); else scene.current?.pause(); };
    // The 3D code loads only when someone scrolls near the footer, and it rests while out of view.
    const watch = new IntersectionObserver(([entry]) => {
      seen.current = entry.isIntersecting;
      if (seen.current && !loading) {
        loading = true;
        import("@/lib/festive-scene").then(({ createScene }) => {
          if (gone) return;
          scene.current = createScene(node);
          if (!scene.current) setShow(false);
          update();
        }).catch(() => setShow(false));
      }
      update();
    }, { rootMargin: "120px" });
    const size = new ResizeObserver(() => scene.current?.resize());
    const lost = () => setShow(false);
    watch.observe(node); size.observe(node);
    document.addEventListener("visibilitychange", update);
    node.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true; watch.disconnect(); size.disconnect();
      document.removeEventListener("visibilitychange", update);
      node.removeEventListener("webglcontextlost", lost);
      scene.current?.destroy(); scene.current = null;
    };
  }, [show]);

  if (!show) return null;
  const toggle = () => {
    const next = !paused;
    pausedNow.current = next;
    setPaused(next);
    try { localStorage.setItem(PAUSED, next ? "1" : "0"); } catch { /* Kept for this visit only. */ }
    if (next) scene.current?.pause(); else if (seen.current) scene.current?.play();
  };
  return (
    <div className="relative mb-3 h-52 overflow-hidden rounded-2xl border border-accent/25 sm:h-60" style={{ background: "radial-gradient(circle at 16% 24%, #f6f1d8 0 15px, rgba(246,241,216,.22) 16px, transparent 74px), linear-gradient(#0b1733, #1d2f5c 58%, #3a4f86)" }}>
      <canvas ref={canvas} onClick={() => scene.current?.jump()} role="img" aria-label="Santa runs and throws snowballs at a snowman while snow falls" title="Tap to make Santa jump" className="absolute inset-0 h-full w-full cursor-pointer" />
      <p className="pointer-events-none absolute inset-x-0 top-3 text-center font-serif text-lg text-white sm:text-xl" style={{ textShadow: "0 1px 6px rgba(0,0,0,.5)" }}>{new Date().getMonth() === 0 || new Date().getDate() > 26 ? "Happy New Year" : "Merry Christmas"}</p>
      <button type="button" onClick={toggle} aria-label={paused ? "Play the animation" : "Pause the animation"} className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-black/35 text-white hover:bg-black/55">
        {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
      </button>
    </div>
  );
}

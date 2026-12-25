"use client";

import { useEffect, useState } from "react";
import { festiveGreeting } from "./festive-footer";

const BULBS = ["#e5484d", "#f5b83d", "#3fa46a", "#4c8df6", "#e8729f"];
/** A wire hung in five soft bows, with a bulb every few steps. Heights follow the same curve as the wire. */
const BOWS = 5, STEP = 1000 / BOWS;
const lights = Array.from({ length: 30 }, (_, i) => { const x = ((i + 0.5) / 30) * 1000, t = (x % STEP) / STEP; return { x, y: 4 + 4 * 30 * t * (1 - t) * 0.5, color: BULBS[i % BULBS.length], delay: (i * 0.37) % 2.4 }; });
const flakes = Array.from({ length: 22 }, (_, i) => ({ left: (i * 37 + 11) % 100, size: 3 + (i % 4), time: 9 + ((i * 5) % 9), delay: -((i * 2.7) % 16), sway: (i % 2 ? 1 : -1) * (10 + (i % 5) * 7) }));

/** Christmas on the first screen: a string of lights, a little snow and a greeting. Shown on the same days as Santa. */
export function FestiveHero({ exam }: { exam?: string }) {
  const [greeting, setGreeting] = useState("");
  useEffect(() => { setGreeting(festiveGreeting()); }, []);
  if (!greeting) return null;
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-9 overflow-hidden">
        <svg viewBox="0 0 1000 24" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-6 w-full" fill="none">
          <path d={Array.from({ length: BOWS }, (_, i) => `${i ? "" : "M0 0"}Q${i * STEP + STEP / 2} 32 ${(i + 1) * STEP} 0`).join("")} stroke="var(--muted)" strokeOpacity=".55" vectorEffect="non-scaling-stroke" />
        </svg>
        {lights.map((light, i) => <span key={i} className={`festive-bulb absolute h-2.5 w-[7px] -translate-x-1/2 rounded-[50%_50%_50%_50%/38%_38%_62%_62%] ${i % 2 ? "max-sm:hidden" : ""}`} style={{ left: `${light.x / 10}%`, top: light.y / 1.05 - 1, background: light.color, color: light.color, animationDelay: `${light.delay}s` }} />)}
      </div>
      <div aria-hidden="true" className="festive-snow pointer-events-none absolute inset-0 overflow-hidden">
        {flakes.map((flake, i) => <span key={i} className="festive-flake absolute top-0 rounded-full" style={{ left: `${flake.left}%`, width: flake.size, height: flake.size, animationDuration: `${flake.time}s`, animationDelay: `${flake.delay}s`, ["--sway" as string]: `${flake.sway}px` }} />)}
      </div>
      <p className="landing-rise relative z-10 mb-4 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface/85 px-3.5 py-1.5 text-sm text-ink shadow-sm">
        <span aria-hidden="true" className="flex gap-1">{BULBS.slice(0, 3).map((color, i) => <i key={color} className="festive-bulb size-1.5 rounded-full" style={{ background: color, color, animationDelay: `${i * 0.6}s` }} />)}</span>
        {greeting}{exam && <span className="text-muted max-sm:hidden">· {exam}</span>}
      </p>
    </>
  );
}

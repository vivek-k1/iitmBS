"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** True once the element has come into view. `ahead` keeps it false until it is that far inside the screen. */
export function useSeen<T extends HTMLElement>(ahead = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); watch.disconnect(); } }, { rootMargin: ahead });
    watch.observe(node);
    return () => watch.disconnect();
  }, [ahead]);
  return [ref, seen] as const;
}

/**
 * Content that rises into place when it is scrolled to. It is only hidden after the page is running and only when it is
 * below the screen, so nothing blinks, and it stays visible without JavaScript or for people who turned movement off.
 */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches || node.getBoundingClientRect().top < window.innerHeight) return;
    node.dataset.reveal = "wait";
    const show = () => { node.dataset.reveal = "in"; };
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting || entry.boundingClientRect.top < 0) { show(); watch.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    watch.observe(node);
    // Focus with the keyboard, a print or a jump to a heading must never land on something invisible.
    node.addEventListener("focusin", show);
    window.addEventListener("beforeprint", show);
    return () => { watch.disconnect(); node.removeEventListener("focusin", show); window.removeEventListener("beforeprint", show); };
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>{children}</div>;
}

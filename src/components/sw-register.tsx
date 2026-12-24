"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Registers the service worker that makes the site installable and usable offline.
export function ServiceWorkerRegister() {
  const pathname = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    if (pathname !== "/tools/my-term" && pathname !== "/tools/my-term/") return;

    const workers = navigator.serviceWorker;
    const cachePage = () => {
      if (navigator.onLine) workers.controller?.postMessage("cache-my-courses");
    };
    // The first document can finish loading before the worker takes control.
    workers.addEventListener("controllerchange", cachePage);
    window.addEventListener("online", cachePage);
    cachePage();
    return () => {
      workers.removeEventListener("controllerchange", cachePage);
      window.removeEventListener("online", cachePage);
    };
  }, [pathname]);
  return null;
}

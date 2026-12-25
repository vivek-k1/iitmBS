"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Theme = "paper" | "light" | "dark" | "pink";
export const THEMES: { id: Theme; label: string }[] = [
  { id: "paper", label: "Paper" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "pink", label: "Pink" },
];
const KEY = "companion-theme";

function readTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    return t === "dark" || t === "paper" || t === "pink" ? t : "light";
  } catch {
    return "light";
  }
}

const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({ theme: "light", setTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Nothing is chosen until the saved theme has been read, so a saved theme never flashes the default.
  const [saved, setThemeState] = useState<Theme | null>(null);
  const theme = saved || "light";
  useEffect(() => setThemeState(readTheme()), []);
  useEffect(() => {
    if (!saved) return;
    const root = document.documentElement;
    root.dataset.theme = saved;
    root.classList.toggle("dark", saved === "dark");
    // The bar of the phone browser takes the colour of the site's own bar.
    const bar = getComputedStyle(root).getPropertyValue("--bar").trim();
    if (bar) document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", bar));
  }, [saved]);
  function setTheme(next: Theme) {
    setThemeState(next);
    try { localStorage.setItem(KEY, next); } catch { /* ignore */ }
  }
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

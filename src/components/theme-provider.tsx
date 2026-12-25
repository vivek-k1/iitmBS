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
    return t === "dark" || t === "light" || t === "pink" ? t : "paper";
  } catch {
    return "paper";
  }
}

const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({ theme: "paper", setTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("paper");
  useEffect(() => setThemeState(readTheme()), []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);
  function setTheme(next: Theme) {
    setThemeState(next);
    try { localStorage.setItem(KEY, next); } catch { /* ignore */ }
  }
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

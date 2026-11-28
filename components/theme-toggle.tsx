"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "hello-theme";
const THEME_EVENT = "hello-theme-change";

const INLINE_THEME_PROPS = [
  "--background",
  "--foreground",
  "--card",
  "--card-foreground",
  "--popover",
  "--popover-foreground",
  "--primary",
  "--primary-foreground",
  "--secondary",
  "--secondary-foreground",
  "--muted",
  "--muted-foreground",
  "--subtle",
  "--accent",
  "--accent-foreground",
  "--border",
  "--input",
  "--ring",
  "--destructive",
];

export function resolvePreferredDark(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
  } catch {
    // ignore storage errors
  }
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function clearInlineThemeOverrides() {
  const root = document.documentElement;
  for (const prop of INLINE_THEME_PROPS) {
    root.style.removeProperty(prop);
  }
}

export function ThemeToggle({ label = "Theme", className }: { label?: string; className?: string }) {
  const [dark, setDark] = useState<boolean>(true);

  useEffect(() => {
    const sync = () => {
      const isDark = resolvePreferredDark();
      document.documentElement.classList.toggle("dark", isDark);
      setDark(isDark);
    };
    sync();
    window.addEventListener(THEME_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    const root = document.documentElement;
    clearInlineThemeOverrides();
    root.classList.toggle("dark", next);
    setDark(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={label}
      className={className}
    >
      {label}
    </Button>
  );
}

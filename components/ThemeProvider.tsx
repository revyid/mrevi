"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { clearInlineThemeOverrides, resolvePreferredDark } from "@/components/theme-toggle";

interface ThemeProviderProps {
  theme: Record<string, string>;
}

const STORAGE_KEY = "hello-theme";

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Convert a hex color to an accurate OKLCH() string (Björn Ottosson OKLab). */
export function hexToOklch(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!result) return hex;
  const r = srgbToLinear(parseInt(result[1], 16) / 255);
  const g = srgbToLinear(parseInt(result[2], 16) / 255);
  const b = srgbToLinear(parseInt(result[3], 16) / 255);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const b_ = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;

  const C = Math.sqrt(a * a + b_ * b_);
  const H = C < 1e-4 ? 0 : ((Math.atan2(b_, a) * 180) / Math.PI + 360) % 360;
  return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${Math.round(H)})`;
}

export function ThemeProvider({ theme }: ThemeProviderProps) {
  const pathname = usePathname();

  // Always re-sync html.dark across locale switches & soft navigations
  useEffect(() => {
    const root = document.documentElement;
    const isDark = resolvePreferredDark();
    root.classList.toggle("dark", isDark);
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = resolvePreferredDark();
    root.classList.toggle("dark", isDark);

    // Respect explicit user light/dark preference over DB inline overrides
    let manualChoice: string | null = null;
    try {
      manualChoice = localStorage.getItem(STORAGE_KEY);
    } catch {
      manualChoice = null;
    }
    if (manualChoice === "light" || manualChoice === "dark") {
      clearInlineThemeOverrides();
      return;
    }

    if (!theme || Object.keys(theme).length === 0) return;
    root.classList.add("theme-changing");

    const bg = theme.theme_background ? hexToOklch(theme.theme_background) : null;
    const fg = theme.theme_foreground ? hexToOklch(theme.theme_foreground) : null;

    if (bg) root.style.setProperty("--background", bg);
    if (fg) {
      root.style.setProperty("--foreground", fg);
      root.style.setProperty("--muted-foreground", `color-mix(in oklch, ${fg} 68%, ${bg ?? "var(--background)"})`);
      root.style.setProperty("--subtle", `color-mix(in oklch, ${fg} 50%, ${bg ?? "var(--background)"})`);
      root.style.setProperty("--ring", fg);
      if (!theme.theme_border) {
        root.style.setProperty("--input", `color-mix(in oklch, ${fg} 26%, transparent)`);
      }
    }
    if (theme.theme_card) {
      const card = hexToOklch(theme.theme_card);
      root.style.setProperty("--card", card);
      root.style.setProperty("--popover", card);
      if (fg) {
        root.style.setProperty("--card-foreground", fg);
        root.style.setProperty("--popover-foreground", fg);
      }
    }
    if (theme.theme_primary) {
      const primary = hexToOklch(theme.theme_primary);
      root.style.setProperty("--primary", primary);
      root.style.setProperty("--secondary-foreground", primary);
    }
    if (theme.theme_muted) {
      const muted = hexToOklch(theme.theme_muted);
      root.style.setProperty("--muted", muted);
      root.style.setProperty("--secondary", muted);
    }
    if (theme.theme_muted_foreground) {
      root.style.setProperty("--muted-foreground", hexToOklch(theme.theme_muted_foreground));
    }
    if (theme.theme_subtle) {
      root.style.setProperty("--subtle", hexToOklch(theme.theme_subtle));
    }
    if (theme.theme_accent) {
      const ok = hexToOklch(theme.theme_accent);
      root.style.setProperty("--accent", ok);
      root.style.setProperty("--accent-brand", ok);
      if (fg) root.style.setProperty("--accent-foreground", fg);
    }
    if (theme.theme_border) {
      const border = hexToOklch(theme.theme_border);
      root.style.setProperty("--border", border);
      root.style.setProperty(
        "--input",
        theme.theme_input
          ? hexToOklch(theme.theme_input)
          : `color-mix(in oklch, ${fg ?? "var(--foreground)"} 26%, ${border})`
      );
    }
    if (theme.theme_ring) {
      root.style.setProperty("--ring", hexToOklch(theme.theme_ring));
    }
    if (theme.theme_destructive) {
      root.style.setProperty("--destructive", hexToOklch(theme.theme_destructive));
    }
    if (theme.theme_radius) {
      root.style.setProperty("--radius", `${theme.theme_radius}rem`);
    }

    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-changing")));
  }, [theme, pathname]);

  return null;
}

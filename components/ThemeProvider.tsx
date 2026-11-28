"use client";

import { useEffect } from "react";

interface ThemeProviderProps {
  theme: Record<string, string>;
}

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
  useEffect(() => {
    if (!theme || Object.keys(theme).length === 0) return;
    const root = document.documentElement;
    root.classList.add("theme-changing");

    if (theme.theme_background) root.style.setProperty("--background", hexToOklch(theme.theme_background));
    if (theme.theme_foreground) root.style.setProperty("--foreground", hexToOklch(theme.theme_foreground));
    if (theme.theme_card) {
      root.style.setProperty("--card", hexToOklch(theme.theme_card));
      root.style.setProperty("--card-foreground", hexToOklch(theme.theme_foreground || "#fafafa"));
      root.style.setProperty("--popover", hexToOklch(theme.theme_card));
      root.style.setProperty("--popover-foreground", hexToOklch(theme.theme_foreground || "#fafafa"));
    }
    if (theme.theme_primary) {
      root.style.setProperty("--primary", hexToOklch(theme.theme_primary));
      root.style.setProperty("--secondary-foreground", hexToOklch(theme.theme_primary));
    }
    if (theme.theme_muted) {
      root.style.setProperty("--muted", hexToOklch(theme.theme_muted));
      root.style.setProperty("--secondary", hexToOklch(theme.theme_muted));
    }
    if (theme.theme_accent) {
      const ok = hexToOklch(theme.theme_accent);
      root.style.setProperty("--accent", ok);
      root.style.setProperty("--accent-brand", ok);
      root.style.setProperty("--accent-foreground", hexToOklch(theme.theme_foreground || "#fafafa"));
    }
    if (theme.theme_border) {
      root.style.setProperty("--border", hexToOklch(theme.theme_border));
      root.style.setProperty("--input", hexToOklch(theme.theme_border));
    }
    if (theme.theme_ring) root.style.setProperty("--ring", hexToOklch(theme.theme_ring));
    if (theme.theme_destructive) root.style.setProperty("--destructive", hexToOklch(theme.theme_destructive));
    if (theme.theme_radius) root.style.setProperty("--radius", `${theme.theme_radius}rem`);

    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-changing")));
  }, [theme]);

  return null;
}

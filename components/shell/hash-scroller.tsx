"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function HashScroller() {
  const pathname = usePathname();

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    let cancelled = false;
    const tryScroll = () => {
      if (!cancelled) document.getElementById(id)?.scrollIntoView({ block: "start" });
    };
    requestAnimationFrame(tryScroll);
    const timers = [50, 150].map((ms) => window.setTimeout(tryScroll, ms));
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [pathname]);

  return null;
}

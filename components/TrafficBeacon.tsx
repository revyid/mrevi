"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const COLLECTOR_URL =
  process.env.NEXT_PUBLIC_TRAFFIC_COLLECTOR_URL ||
  "https://admin.revy.my.id/api/traffic/collect";

export function TrafficBeacon({ site }: { site: "porto" | "store" | "admin" | "api" }) {
  const pathname = usePathname();
  const lastSentRef = useRef<string>("");

  useEffect(() => {
    if (!pathname) return;
    const key = `${site}:${pathname}`;
    if (lastSentRef.current === key) return;
    lastSentRef.current = key;

    const payload = JSON.stringify({
      site,
      path: pathname,
      referrer: typeof document !== "undefined" ? document.referrer || null : null,
    });

    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon(COLLECTOR_URL, blob);
      } else {
        fetch(COLLECTOR_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Never impact UX if telemetry fails
    }
  }, [pathname, site]);

  return null;
}

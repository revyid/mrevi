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

    fetch(COLLECTOR_URL, {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      headers: { "Content-Type": "text/plain" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }, [pathname, site]);

  return null;
}

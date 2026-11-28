"use client";

import { useEffect, useState } from "react";
import { DotmHex5 } from "@/components/ui/dotm-hex-5";

const STORAGE_KEY = "revy_preloader_shown";

export function Preloader({ label = "REVY ADMIN" }: { label?: string }) {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Skip preloader if reduced motion is enabled or already shown in this tab session
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyShown =
      typeof window !== "undefined" && sessionStorage.getItem(STORAGE_KEY) === "1";

    if (reduced || alreadyShown) {
      setVisible(false);
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // ignore storage quota errors
      }
    }, 520);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 860);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading workspace"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-background transition-all duration-300 ease-out ${
        exiting ? "opacity-0 scale-[1.03] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      <div className="flex flex-col items-center gap-5">
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute size-20 rounded-full bg-[#f46c38]/15 blur-xl animate-pulse"
          />
          <DotmHex5 size={46} bloom />
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="font-mono text-[11px] tracking-[0.28em] text-muted-foreground uppercase">
            {label}
          </span>
          <div className="h-[2px] w-36 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-full origin-left bg-[#f46c38] animate-preloader-bar" />
          </div>
        </div>
      </div>
    </div>
  );
}

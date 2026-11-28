"use client";

import { useEffect, useState } from "react";

interface PreloaderProps {
  wordmark?: string;
  label?: string;
}

const STORAGE_KEY = "revy_preloader_v3_shown";

export function Preloader({
  wordmark = "REVY",
  label = "M. REVI RAMADHAN",
}: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"counting" | "fadeText" | "lift">("counting");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyShown =
      typeof window !== "undefined" && sessionStorage.getItem(STORAGE_KEY) === "1";

    if (reduced || alreadyShown) {
      setVisible(false);
      return;
    }

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const DURATION = 950;
    const start = performance.now();
    let rafId = 0;
    let fadeTimer = 0;
    let liftTimer = 0;
    let hideTimer = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - t, 4);
      setProgress(Math.min(100, Math.round(eased * 100)));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        fadeTimer = window.setTimeout(() => setPhase("fadeText"), 120);
        liftTimer = window.setTimeout(() => {
          setPhase("lift");
          document.documentElement.style.overflow = prevOverflow;
          try {
            sessionStorage.setItem(STORAGE_KEY, "1");
          } catch {}
        }, 360);
        hideTimer = window.setTimeout(() => setVisible(false), 1020);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(liftTimer);
      window.clearTimeout(hideTimer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  if (!visible) return null;

  const counter = String(progress).padStart(3, "0");
  const textHidden = phase === "fadeText" || phase === "lift";

  return (
    <div
      role="status"
      aria-label={`Loading ${label}`}
      style={{ transitionTimingFunction: "cubic-bezier(0.77, 0, 0.175, 1)" }}
      className={`fixed inset-0 z-[150] flex items-center justify-center bg-[#141414] px-6 select-none transition-transform duration-650 ${
        phase === "lift" ? "-translate-y-full pointer-events-none" : "translate-y-0"
      }`}
    >
      <div
        className={`w-full max-w-[260px] flex flex-col items-center transition-opacity duration-250 ease-out ${
          textHidden ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="font-heading text-4xl sm:text-5xl font-light tracking-[0.22em] text-[#f4f4f2] pl-[0.22em]">
          {wordmark}
        </span>

        <div className="mt-7 h-px w-full bg-white/12 overflow-hidden">
          <div
            className="h-full bg-[#f46c38] transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 w-full flex items-center justify-between text-[10px] font-mono tracking-[0.14em] text-[#8e8e93]">
          <span>{label}</span>
          <span className="tabular-nums text-[#d4d4d8]">{counter}</span>
        </div>
      </div>
    </div>
  );
}

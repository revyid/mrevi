"use client";

import { useEffect, useState } from "react";
import { DotmHex5 } from "@/components/ui/dotm-hex-5";

interface PreloaderProps {
  wordmark?: string;
  label?: string;
}

const STORAGE_KEY = "revy_preloader_v5_shown";

export function Preloader({
  wordmark = "REVY",
  label = "M. Revi Ramadhan",
}: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"enter" | "morph" | "ready" | "exit">("enter");
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const words =
    wordmark === "STORE"
      ? ["Halo", "Welcome", "Revy Store"]
      : wordmark === "ADMIN"
        ? ["Workspace", "Control", "Revy Admin"]
        : ["Halo", "Hello", "M. Revi Ramadhan"];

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

    const rafEnter = requestAnimationFrame(() => setPhase("morph"));

    const t1 = window.setTimeout(() => setGreetingIndex(1), 340);
    const t2 = window.setTimeout(() => setGreetingIndex(2), 680);

    const DURATION = 1220;
    const start = performance.now();
    let rafId = 0;
    let readyTimer = 0;
    let exitTimer = 0;
    let hideTimer = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      // Silky quintic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.min(100, Math.round(eased * 100)));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        readyTimer = window.setTimeout(() => setPhase("ready"), 80);
        exitTimer = window.setTimeout(() => {
          setPhase("exit");
          document.documentElement.style.overflow = prevOverflow;
          try {
            sessionStorage.setItem(STORAGE_KEY, "1");
          } catch {}
        }, 280);
        hideTimer = window.setTimeout(() => setVisible(false), 1080);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafEnter);
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(readyTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  if (!visible) return null;

  const isEntering = phase === "enter";
  const isReady = phase === "ready";
  const isExiting = phase === "exit";

  return (
    <div
      role="status"
      aria-label={`Loading ${label}`}
      style={{
        transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
      }}
      className={`fixed inset-0 z-[150] flex items-center justify-center bg-background px-6 select-none transition-all duration-750 ${
        isExiting
          ? "-translate-y-full rounded-b-[100%_96px] pointer-events-none"
          : "translate-y-0 rounded-b-none"
      }`}
    >
      <div
        style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
        className={`flex flex-col items-center text-center transition-all duration-500 ${
          isEntering
            ? "opacity-0 translate-y-4 scale-95"
            : isReady || isExiting
              ? "opacity-0 -translate-y-5 scale-95"
              : "opacity-100 translate-y-0 scale-100"
        }`}
      >
        {/* Site signature DotmHex5 emblem */}
        <div
          style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
          className={`mb-5 transition-transform duration-500 ${
            isEntering ? "scale-75" : "scale-100"
          }`}
        >
          <DotmHex5 size={36} bloom />
        </div>

        {/* Smooth morphing greeting -> brand name in site's own Poppins heading font */}
        <div className="h-12 sm:h-14 overflow-hidden flex items-center justify-center">
          <div
            key={greetingIndex}
            className="animate-panel-enter flex items-center gap-2.5 font-heading text-2xl sm:text-4xl font-bold tracking-tight text-foreground"
          >
            <span className="size-2.5 rounded-full bg-[#f46c38] shrink-0" />
            <span>{words[greetingIndex]}</span>
          </div>
        </div>

        {/* Silky capsule progress bar + percentage in site's Inter font */}
        <div className="mt-6 w-52 flex items-center gap-3">
          <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-[#f46c38] transition-[width] duration-100 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs font-medium tabular-nums text-muted-foreground w-8 text-right font-sans">
            {progress}%
          </span>
        </div>
      </div>
    </div>
  );
}

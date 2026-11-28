"use client";

import { useEffect, useState } from "react";
import { Code2Icon, GlobeIcon, SparklesIcon } from "lucide-react";
import { DotmHex5 } from "@/components/ui/dotm-hex-5";

interface PreloaderProps {
  label?: string;
  subtitle?: string;
  domain?: string;
}

const STORAGE_KEY = "revy_preloader_v2_shown";

export function Preloader({
  label = "M. Revi Ramadhan",
  subtitle = "Welcome to my",
  domain = "www.revy.my.id",
}: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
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

    const DURATION = 1050;
    const start = performance.now();
    let rafId = 0;
    let exitTimer = 0;
    let hideTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / DURATION);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -9 * t);
      setProgress(Math.min(100, Math.round(eased * 100)));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => {
          setExiting(true);
          document.documentElement.style.overflow = prevOverflow;
          try {
            sessionStorage.setItem(STORAGE_KEY, "1");
          } catch {}
        }, 160);

        hideTimer = window.setTimeout(() => setVisible(false), 820);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  if (!visible) return null;

  const formattedCount = String(progress).padStart(3, "0");

  return (
    <div
      role="status"
      aria-label={`Loading ${label}`}
      style={{ transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)" }}
      className={`fixed inset-0 z-[150] flex flex-col items-center justify-center bg-[#0c0c0e] text-foreground overflow-hidden select-none transition-transform duration-700 ${
        exiting ? "-translate-y-full pointer-events-none" : "translate-y-0"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 h-72 w-[520px] rounded-full bg-[#f46c38]/15 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/2 -translate-x-1/2 h-72 w-[480px] rounded-full bg-[#f46c38]/10 blur-[120px]"
      />

      <div
        className={`relative z-10 flex flex-col items-center text-center px-6 w-full max-w-md transition-all duration-500 ${
          exiting ? "opacity-0 -translate-y-6 scale-95" : "opacity-100 translate-y-0 scale-100"
        }`}
      >
        <div className="flex items-center gap-3 mb-7">
          <span className="animate-card-rise [animation-delay:0ms] size-9 rounded-full border border-white/10 bg-white/[0.04] flex items-center justify-center text-muted-foreground">
            <Code2Icon className="size-4" />
          </span>
          <span className="animate-card-rise [animation-delay:90ms] size-12 rounded-full border border-[#f46c38]/35 bg-[#f46c38]/10 flex items-center justify-center shadow-[0_0_24px_rgba(244,108,56,0.22)]">
            <DotmHex5 size={24} bloom />
          </span>
          <span className="animate-card-rise [animation-delay:180ms] size-9 rounded-full border border-white/10 bg-white/[0.04] flex items-center justify-center text-muted-foreground">
            <GlobeIcon className="size-4" />
          </span>
        </div>

        <div className="overflow-hidden">
          <p className="animate-card-rise [animation-delay:120ms] text-xs sm:text-sm font-mono uppercase tracking-[0.26em] text-muted-foreground">
            {subtitle}
          </p>
        </div>
        <div className="overflow-hidden mt-2">
          <h1 className="animate-card-rise [animation-delay:220ms] text-3xl sm:text-4xl font-bold tracking-tight font-heading text-white flex items-center justify-center gap-2">
            <span>{label}</span>
            <SparklesIcon className="size-5 text-[#f46c38] shrink-0" aria-hidden="true" />
          </h1>
        </div>

        <div className="w-full max-w-xs mt-8 space-y-2.5">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#f46c38] via-orange-400 to-white transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
            <span className="tracking-wider">{domain}</span>
            <span className="tabular-nums text-white/90 font-semibold">{formattedCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

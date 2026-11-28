"use client";

import { useEffect, useState } from "react";

interface PreloaderProps {
  wordmark?: string;
  label?: string;
}

const STORAGE_KEY = "revy_preloader_v4_shown";
const DECODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789./";

export function Preloader({
  wordmark = "REVY",
  label = "M. REVI RAMADHAN",
}: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"enter" | "hold" | "exitText" | "split">("enter");
  const [progress, setProgress] = useState(0);
  const [decodedLabel, setDecodedLabel] = useState(label);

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

    // Trigger per-character masked slide-in on next animation frame
    const enterRaf = requestAnimationFrame(() => {
      setPhase("hold");
    });

    const DURATION = 1150;
    const start = performance.now();
    let rafId = 0;
    let exitTextTimer = 0;
    let splitTimer = 0;
    let hideTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / DURATION);
      // Smooth ease-out-quart for 000 -> 100 counter
      const eased = 1 - Math.pow(1 - t, 4);
      setProgress(Math.min(100, Math.round(eased * 100)));

      // Crisp left-to-right kinetic text decode during the first 60% of load
      const decodeT = Math.min(1, elapsed / 680);
      const lockedCount = Math.floor(decodeT * label.length);
      if (decodeT < 1) {
        const nextStr = label
          .split("")
          .map((ch, idx) => {
            if (ch === " " || ch === "." || idx < lockedCount) return ch;
            const pick = Math.floor((elapsed / 28 + idx * 7) % DECODE_CHARS.length);
            return DECODE_CHARS[pick];
          })
          .join("");
        setDecodedLabel(nextStr);
      } else {
        setDecodedLabel(label);
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        // Step 1: staggered per-character masked slide-out upward
        exitTextTimer = window.setTimeout(() => {
          setPhase("exitText");
        }, 120);

        // Step 2: 2-panel split curtain wipe (top goes up, bottom goes down)
        splitTimer = window.setTimeout(() => {
          setPhase("split");
          document.documentElement.style.overflow = prevOverflow;
          try {
            sessionStorage.setItem(STORAGE_KEY, "1");
          } catch {
            // ignore storage errors
          }
        }, 460);

        // Step 3: unmount cleanly after curtains leave viewport
        hideTimer = window.setTimeout(() => {
          setVisible(false);
        }, 1180);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(enterRaf);
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTextTimer);
      window.clearTimeout(splitTimer);
      window.clearTimeout(hideTimer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [label]);

  if (!visible) return null;

  const chars = wordmark.split("");
  const counter = String(progress).padStart(3, "0");
  const isEntering = phase === "enter";
  const isExitingText = phase === "exitText" || phase === "split";
  const isSplit = phase === "split";

  return (
    <div
      role="status"
      aria-label={`Loading ${label}`}
      className={`fixed inset-0 z-[150] flex items-center justify-center px-6 select-none overflow-hidden ${
        isSplit ? "pointer-events-none" : ""
      }`}
    >
      {/* Top Curtain Half */}
      <div
        aria-hidden="true"
        style={{ transitionTimingFunction: "cubic-bezier(0.77, 0, 0.175, 1)" }}
        className={`fixed inset-x-0 top-0 h-1/2 bg-[#141414] transition-transform duration-700 ${
          isSplit ? "-translate-y-full" : "translate-y-0"
        }`}
      />
      {/* Bottom Curtain Half */}
      <div
        aria-hidden="true"
        style={{ transitionTimingFunction: "cubic-bezier(0.77, 0, 0.175, 1)" }}
        className={`fixed inset-x-0 bottom-0 h-1/2 bg-[#141414] transition-transform duration-700 ${
          isSplit ? "translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Center Kinetic Typography Stage */}
      <div className="relative z-10 w-full max-w-[300px] flex flex-col items-center">
        {/* Per-character masked slide-in / slide-out wordmark */}
        <div className="overflow-hidden py-1">
          <div className="flex items-center justify-center font-heading text-5xl sm:text-6xl font-medium tracking-[0.18em] text-[#f4f4f2] pl-[0.18em]">
            {chars.map((char, idx) => (
              <span key={`${char}-${idx}`} className="inline-block overflow-hidden">
                <span
                  style={{
                    transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                    transitionDelay: isExitingText ? `${idx * 32}ms` : `${idx * 48}ms`,
                  }}
                  className={`inline-block transition-transform duration-500 ${
                    isEntering
                      ? "translate-y-[115%]"
                      : isExitingText
                        ? "-translate-y-[115%]"
                        : "translate-y-0"
                  }`}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Hairline progress track expanding outward from center */}
        <div
          style={{ transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)" }}
          className={`mt-7 h-px w-full bg-white/12 overflow-hidden transition-all duration-400 ${
            isExitingText ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
          }`}
        >
          <div
            className="h-full bg-[#f46c38] transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Decoded label + live tabular counter with masked vertical reveal */}
        <div className="mt-3 w-full overflow-hidden">
          <div
            style={{ transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)" }}
            className={`flex items-center justify-between text-[11px] font-mono tracking-[0.14em] text-[#8e8e93] transition-all duration-400 ${
              isEntering
                ? "translate-y-full opacity-0"
                : isExitingText
                  ? "-translate-y-full opacity-0"
                  : "translate-y-0 opacity-100"
            }`}
          >
            <span className="truncate">{decodedLabel}</span>
            <span className="tabular-nums text-[#f4f4f2] font-medium shrink-0 ml-3">
              {counter}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

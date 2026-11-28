"use client";

import { useEffect, useRef, useState } from "react";

interface PreloaderProps {
  wordmark?: string;
  label?: string;
}

const ITEMS = [
  { code: "en", name: "English", text: "Hello" },
  { code: "id", name: "Indonesia", text: "Halo" },
  { code: "fr", name: "Français", text: "Bonjour" },
  { code: "es", name: "Español", text: "Hola" },
  { code: "de", name: "Deutsch", text: "Hallo" },
] as const;

const STORAGE_KEY = "revy_hello_preloader_v2_shown";

// Exact timing & cadence from Hello Preloader.html
const START = 200;
const STEP = 1350;
const GAP = 120;
const LAST = 1100;
const EXIT = 600;
const TOTAL = START + (ITEMS.length - 1) * STEP + LAST + EXIT;

interface ActiveWord {
  id: number;
  text: string;
  state: "in" | "out";
}

export function Preloader({ label = "Loading" }: PreloaderProps) {
  const [mounted, setMounted] = useState(true);
  const [done, setDone] = useState(false);
  const [words, setWords] = useState<ActiveWord[]>([]);
  const [langLabel, setLangLabel] = useState<string>(ITEMS[0].name);
  const [labelSwap, setLabelSwap] = useState(false);
  const [percent, setPercent] = useState(0);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyShown =
      typeof window !== "undefined" &&
      (document.documentElement.hasAttribute("data-hello-seen") ||
        sessionStorage.getItem(STORAGE_KEY) === "1");

    if (reduced || alreadyShown) {
      setMounted(false);
      return;
    }

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const retireWord = (id: number) => {
      setWords((prev) => prev.map((w) => (w.id === id ? { ...w, state: "out" } : w)));
      later(() => {
        setWords((prev) => prev.filter((w) => w.id !== id));
      }, EXIT + 100);
    };

    const showWord = (id: number, text: string, name: string) => {
      setWords((prev) => [...prev, { id, text, state: "in" }]);
      setLabelSwap(true);
      later(() => {
        setLangLabel(name);
        setLabelSwap(false);
      }, 350);
    };

    ITEMS.forEach((item, i) => {
      const t = START + i * STEP;
      if (i > 0) later(() => retireWord(i - 1), t - GAP);
      later(() => showWord(i, item.text, item.name), t + (i > 0 ? GAP : 0));
    });

    later(() => retireWord(ITEMS.length - 1), START + (ITEMS.length - 1) * STEP + LAST);

    later(() => {
      setDone(true);
      document.documentElement.style.overflow = prevOverflow;
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
        document.documentElement.setAttribute("data-hello-seen", "");
      } catch {
        // ignore storage errors
      }
      later(() => setMounted(false), 1150);
    }, TOTAL);

    let rafId = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / TOTAL, 1);
      setPercent(Math.round(p * 100));
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      cancelAnimationFrame(rafId);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`hello-loader ${done ? "done" : ""}`}
    >
      <div className="hello-stage" aria-hidden="true">
        {words.map((word) => (
          <div key={word.id} className={`hello-word ${word.state === "in" ? "in" : "out"}`}>
            {Array.from(word.text).map((ch, idx) => (
              <span
                key={`${word.id}-${idx}`}
                className="ch"
                style={{ "--i": idx } as React.CSSProperties}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className="hello-bottom">
        <div className={`hello-label ${labelSwap ? "swap" : ""}`}>{langLabel}</div>
        <div className="hello-count">{percent}%</div>
        <div className="hello-bar">
          <span ref={fillRef} className="hello-fill" />
        </div>
      </div>
    </div>
  );
}

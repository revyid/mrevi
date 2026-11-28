"use client";

import { useState, useEffect, useRef, useLayoutEffect } from "react";

const DEFAULT_ROLES = [
  "Software Engineer",
  "Frontend Developer",
  "Full Stack Developer",
  "UI/UX Enthusiast",
];

export function HeroRolePill({ roles }: { roles?: string[] }) {
  const items = roles && roles.length > 0 ? roles : DEFAULT_ROLES;
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"enter" | "exit">("enter");
  const [width, setWidth] = useState<number | null>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (items.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    if (phase === "enter") {
      const timer = setTimeout(() => setPhase("exit"), 2500);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      setIndex((prev) => (prev + 1) % items.length);
      setPhase("enter");
    }, 350);
    return () => clearTimeout(timer);
  }, [index, phase, items.length]);

  useLayoutEffect(() => {
    if (measureRef.current) setWidth(measureRef.current.offsetWidth);
  }, [index, phase]);

  const currentRole = items[index] ?? "";

  return (
    <span className="inline-flex items-center overflow-hidden">
      <span className="pill-label">
        <span
          ref={measureRef}
          className="pill-wrapper"
          style={{ position: "absolute", visibility: "hidden", whiteSpace: "nowrap" }}
        >
          {currentRole}
        </span>
        <span
          className="pill-wrapper"
          style={width !== null ? { width: `${width}px` } : undefined}
        >
          {currentRole.split("").map((char, i) => (
            <span
              key={`${index}-${i}-${phase}`}
              className={phase === "exit" ? "pill-char-exit" : "pill-char"}
              style={{ animationDelay: `${i * 20}ms` }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}

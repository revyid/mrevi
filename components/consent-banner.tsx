"use client";

import { useCallback, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

const KEY = "analytics-consent";
const OPEN_EVENT = "revy:open-consent";

type Choice = "accepted" | "declined";

function readChoice(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "accepted" || v === "declined" ? v : null;
  } catch {
    return null;
  }
}

// Renders <Analytics> only after an explicit opt-in; shows the banner until a choice is made.
export function ConsentBanner() {
  const t = useTranslations("consent");
  const locale = useLocale();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = readChoice();
    setChoice(saved);
    if (!saved) setOpen(true);
    const reopen = () => {
      setChoice(null);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const choose = useCallback((value: Choice) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* private mode — choice simply won't persist */
    }
    setChoice(value);
    setOpen(false);
  }, []);

  return (
    <>
      {choice === "accepted" && <Analytics />}
      {open && (
        <div
          role="region"
          aria-label={t("title")}
          className="fixed inset-x-0 bottom-4 z-[60] px-4 pointer-events-none"
        >
          <div className="pointer-events-auto mx-auto flex max-w-[780px] flex-col gap-3 rounded-2xl border border-input bg-background px-5 py-4 text-foreground shadow-[0_18px_50px_-18px_rgba(0,0,0,.45)] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="font-sans font-medium text-foreground">{t("title")}. </span>
              {t("description")}{" "}
              <a href={`/${locale}/privacy`} className="tlink text-foreground">
                {t("privacyLink")}
              </a>
              .
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => choose("declined")}>
                {t("decline")}
              </Button>
              <Button type="button" variant="default" size="sm" onClick={() => choose("accepted")}>
                {t("accept")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Footer link to re-open the banner after a choice was made.
export function ConsentReopen() {
  const t = useTranslations("consent");
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className="min-h-11 px-1 hover:text-foreground transition-colors"
    >
      {t("changeChoice")}
    </button>
  );
}

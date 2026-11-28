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

function useSafeConsentT() {
  const t = useTranslations("consent");
  const locale = useLocale();
  const isId = locale === "id";
  const fallbacks: Record<string, string> = isId
    ? {
        title: "Analitik",
        description:
          "Kami memakai Vercel Analytics untuk melihat halaman mana yang paling membantu Anda. Data hanya dikirim jika Anda menerima. Lihat",
        privacyLink: "Kebijakan Privasi",
        accept: "Terima",
        decline: "Tolak",
        changeChoice: "Preferensi Cookie",
      }
    : {
        title: "Analytics",
        description:
          "We use Vercel Analytics to see which pages help you most. Data is sent only if you accept. See the",
        privacyLink: "Privacy Policy",
        accept: "Accept",
        decline: "Decline",
        changeChoice: "Cookie Preferences",
      };

  return (key: string) => {
    try {
      return t.has(key) ? t(key) : (fallbacks[key] ?? key);
    } catch {
      return fallbacks[key] ?? key;
    }
  };
}

// Renders <Analytics> only after an explicit opt-in; shows the banner until a choice is made.
export function ConsentBanner() {
  const tr = useSafeConsentT();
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
          aria-label={tr("title")}
          className="fixed inset-x-0 bottom-4 z-[60] px-4 pointer-events-none"
        >
          <div className="pointer-events-auto mx-auto flex max-w-[780px] flex-col gap-3 rounded-2xl border border-input bg-background px-5 py-4 text-foreground shadow-[0_18px_50px_-18px_rgba(0,0,0,.45)] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="font-sans font-medium text-foreground">{tr("title")}. </span>
              {tr("description")}{" "}
              <a href={`/${locale}/privacy`} className="tlink text-foreground">
                {tr("privacyLink")}
              </a>
              .
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => choose("declined")}>
                {tr("decline")}
              </Button>
              <Button type="button" variant="default" size="sm" onClick={() => choose("accepted")}>
                {tr("accept")}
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
  const tr = useSafeConsentT();
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className="tlink cursor-pointer text-muted-foreground hover:text-foreground"
    >
      {tr("changeChoice")}
    </button>
  );
}

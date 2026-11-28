"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { CheckIcon, LanguagesIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LOCALES = [
  { code: "en", label: "EN", name: "English" },
  { code: "id", label: "ID", name: "Bahasa Indonesia" },
  { code: "fr", label: "FR", name: "Français" },
  { code: "es", label: "ES", name: "Español" },
  { code: "de", label: "DE", name: "Deutsch" },
] as const;

type LocaleCode = (typeof LOCALES)[number]["code"];

export function useLocaleSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(next: LocaleCode) {
    if (next === locale) return;
    router.replace((pathname as string) || "/", { locale: next });
  }

  return { locale, switchTo };
}

export function LocaleMenuItems() {
  const { locale, switchTo } = useLocaleSwitch();
  return (
    <>
      {LOCALES.map(({ code, label, name }) => {
        const active = code === locale;
        return (
          <DropdownMenuItem
            key={code}
            onClick={() => switchTo(code)}
            aria-current={active ? "true" : undefined}
            className={active ? "font-medium" : undefined}
          >
            {active && <CheckIcon className="size-3.5 mr-1" aria-hidden="true" />}
            <span className={active ? undefined : "ml-5"}>{label} — {name}</span>
          </DropdownMenuItem>
        );
      })}
    </>
  );
}

export function LocaleDropdown() {
  const t = useTranslations("nav");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("language")}
        className="flex size-9 items-center justify-center rounded-full text-subtle transition-colors duration-[400ms] ease-hello cursor-pointer outline-none [@media(hover:hover)]:hover:text-foreground [@media(hover:hover)]:hover:bg-muted"
      >
        <LanguagesIcon className="size-4" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <LocaleMenuItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

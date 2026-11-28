"use client";

import { useLocale } from "next-intl";
import { toast } from "sonner";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Chip } from "@/components/ui/chip";
import { cn } from "@/lib/utils";

const LOCALES = [
  { code: "en", label: "EN", greeting: "Hello." },
  { code: "id", label: "ID", greeting: "Halo." },
  { code: "fr", label: "FR", greeting: "Bonjour." },
  { code: "es", label: "ES", greeting: "Hola." },
  { code: "de", label: "DE", greeting: "Hallo." },
] as const;

export function LocaleChips({ className, onSelect }: { className?: string; onSelect?: () => void }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const handleSwitch = (code: string, greeting: string) => {
    if (code === locale) return;
    toast.success(greeting);
    onSelect?.();
    router.replace(pathname || "/", { locale: code });
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} role="group" aria-label="Language">
      {LOCALES.map((loc) => (
        <Chip
          key={loc.code}
          pressed={locale === loc.code}
          onClick={() => handleSwitch(loc.code, loc.greeting)}
          className="min-h-9 px-3.5 py-1 text-[11px] uppercase tracking-[.14em]"
        >
          {loc.label}
        </Chip>
      ))}
    </div>
  );
}

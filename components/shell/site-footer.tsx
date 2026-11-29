"use client";

import { usePathname } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { ConsentReopen } from "@/components/consent-banner";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleChips } from "@/components/shell/locale-chips";

export interface FooterLinkItem {
  href: string;
  label: string;
}

export interface SiteFooterProps {
  brand?: string;
  tagline: string;
  legalLinks: FooterLinkItem[];
  hideOnSegments?: string[];
}

export function SiteFooter({
  brand = "revy",
  tagline,
  legalLinks,
  hideOnSegments = ["/admin", "/login", "/register", "/callback"],
}: SiteFooterProps) {
  const pathname = usePathname();
  const withoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";
  if (hideOnSegments.some((seg) => withoutLocale.startsWith(seg))) return null;

  const year = new Date().getFullYear();

  return (
    <footer data-slot="site-footer" className="mx-auto mt-20 w-full max-w-[980px] px-[clamp(24px,5vw,56px)] pb-14">
      <div className="border-t border-border pt-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <Link href="/" className="serif inline-block text-[clamp(36px,6vw,56px)] leading-none text-foreground">
              {brand}
              <em className="fade">.</em>
            </Link>
            <p className="mt-3 max-w-[44ch] text-sm text-muted-foreground">{tagline}</p>
          </div>

          <div className="space-y-3">
            <img
              src="/art/08-hand-holding-laurel.webp"
              alt=""
              aria-hidden="true"
              width={780}
              height={520}
              loading="lazy"
              className="pointer-events-none hidden h-auto w-36 select-none object-contain opacity-70 invert mix-blend-multiply dark:opacity-65 dark:invert-0 dark:mix-blend-screen sm:block"
            />
            <p className="cap">Say hello</p>
            <LocaleChips />
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-subtle">
          <div className="flex flex-wrap items-center gap-5">
            {legalLinks.map((item) => (
              <Link key={item.href} href={item.href} className="tlink text-muted-foreground hover:text-foreground">
                {item.label}
              </Link>
            ))}
            <ConsentReopen />
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span className="tabular-nums">© {year} {brand}.my.id</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { ConsentReopen } from "@/components/consent-banner";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleChips } from "@/components/shell/locale-chips";
import { LaurelDivider } from "@/components/decor/ornament";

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
      <div className="relative border-t border-border pt-14">
        <LaurelDivider />
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <Link href="/" className="serif stipple-text inline-block text-[clamp(36px,6vw,56px)] leading-none text-foreground">
              {brand}
              <em className="fade">.</em>
            </Link>
            <p className="mt-3 max-w-[44ch] text-sm text-muted-foreground">{tagline}</p>
          </div>

          <div className="space-y-2.5">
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

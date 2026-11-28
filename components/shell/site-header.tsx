"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccountMenu, type ShellUser } from "@/components/shell/account-menu";
import { MobileMenu, type ResolvedNavItem } from "@/components/shell/mobile-menu";
import { cn } from "@/lib/utils";

export interface NavLinkInput {
  href: string;
  label: string;
  tkey?: string;
  icon?: string;
  is_visible?: boolean;
}

const HREF_TKEYS: Record<string, string> = {
  "/": "home",
  "/projects": "projects",
  "/journey": "experience",
  "/tools": "tools",
  "/blog": "thoughts",
  "#section-projects": "projects",
  "#section-journey": "experience",
  "#section-experience": "experience",
  "#section-tools": "tools",
  "#section-blog": "thoughts",
  "/#section-projects": "projects",
  "/#section-journey": "experience",
  "/#section-experience": "experience",
  "/#section-tools": "tools",
  "/#section-blog": "thoughts",
};

const LOCALE_CODES = [
  { code: "en", label: "EN — English" },
  { code: "id", label: "ID — Indonesia" },
  { code: "fr", label: "FR — Français" },
  { code: "es", label: "ES — Español" },
  { code: "de", label: "DE — Deutsch" },
];

export interface SiteHeaderProps {
  brand?: string;
  links: NavLinkInput[];
  initialUser?: ShellUser | null;
  cta?: { label: string; href: string; external?: boolean };
  showProfileLink?: boolean;
  hideOnSegments?: string[];
}

export function SiteHeader({
  brand = "revy",
  links,
  initialUser,
  cta,
  showProfileLink = true,
  hideOnSegments = ["/admin", "/login", "/register", "/callback"],
}: SiteHeaderProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("nav");

  const withoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";
  const hiddenRoute = hideOnSegments.some((seg) => withoutLocale.startsWith(seg));

  const [activeHash, setActiveHash] = React.useState<string>("");
  const [hiddenOnScroll, setHiddenOnScroll] = React.useState(false);

  // Gliding hover pill state
  const navRef = React.useRef<HTMLDivElement>(null);
  const [hl, setHl] = React.useState<{ left: number; width: number; show: boolean }>({
    left: 0,
    width: 0,
    show: false,
  });

  // Hide on scroll down > 80px, show on scroll up (respect reduced-motion)
  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 80 && y > lastY + 6) {
        setHiddenOnScroll(true);
      } else if (y < lastY - 4 || y <= 80) {
        setHiddenOnScroll(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const visibleLinks = React.useMemo(
    () => links.filter((l) => l.is_visible !== false),
    [links]
  );

  // Scroll-spy for hash links on homepage
  React.useEffect(() => {
    if (withoutLocale !== "/") {
      setActiveHash("");
      return;
    }
    const ids = visibleLinks
      .map((l) => {
        const idx = l.href.indexOf("#");
        return idx >= 0 ? l.href.slice(idx + 1) : null;
      })
      .filter((id): id is string => Boolean(id));

    if (ids.length === 0) return;

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveHash(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.4] }
    );
    elements.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [withoutLocale, visibleLinks]);

  if (hiddenRoute) return null;

  const resolved: ResolvedNavItem[] = visibleLinks.map((l) => {
    const external = /^https?:\/\//i.test(l.href);
    const tkey = l.tkey || HREF_TKEYS[l.href];
    const label = tkey && t.has(tkey) ? t(tkey) : l.label;
    const hashIdx = l.href.indexOf("#");
    let active = false;
    if (!external) {
      if (hashIdx >= 0) {
        active = withoutLocale === "/" && activeHash === l.href.slice(hashIdx);
      } else if (l.href === "/") {
        active = withoutLocale === "/" && !activeHash;
      } else {
        active = withoutLocale === l.href || withoutLocale.startsWith(`${l.href}/`);
      }
    }
    return { href: l.href, label, external, active };
  });

  const moveHl = (el: HTMLElement) => {
    const parent = navRef.current;
    if (!parent) return;
    const pr = parent.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    setHl({ left: er.left - pr.left, width: er.width, show: true });
  };

  return (
    <header
      data-slot="site-header"
      className={cn(
        "fixed inset-x-0 top-4 z-50 mx-auto w-[min(100%-24px,980px)]",
        "transition-transform duration-[600ms]",
        hiddenOnScroll ? "-translate-y-[140%] ease-hello-leave" : "translate-y-0 ease-hello"
      )}
    >
      <div className="flex items-center justify-between gap-2 rounded-full border border-border bg-background py-2 pr-2 pl-[26px]">
        <Link
          href="/"
          className="serif shrink-0 text-[26px] leading-none text-foreground outline-none"
        >
          {brand}
          <em className="fade">.</em>
        </Link>

        {/* Desktop links (>=768px): labels always visible + gliding hover pill */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          onMouseLeave={() => setHl((s) => ({ ...s, show: false }))}
          className="relative hidden items-center gap-0.5 md:flex"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-muted transition-[transform,width,opacity] duration-[550ms] ease-hello"
            style={{
              width: `${hl.width}px`,
              transform: `translate3d(${hl.left}px, 0, 0)`,
              opacity: hl.show ? 1 : 0,
            }}
          />
          {resolved.map((item) => {
            const cls = cn(
              "relative z-10 inline-flex min-h-9 items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] transition-colors duration-[350ms] ease-hello",
              item.active ? "text-foreground font-medium" : "text-subtle [@media(hover:hover)]:hover:text-foreground"
            );
            if (item.external) {
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={(e) => moveHl(e.currentTarget)}
                  className={cls}
                >
                  {item.label}
                  <span className="text-[11px] opacity-60">↗</span>
                </a>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                onMouseEnter={(e) => moveHl(e.currentTarget)}
                className={cls}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-1">
          <div className="hidden items-center gap-1 md:flex">
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Switch language"
                className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full px-2.5 text-[11px] uppercase tracking-[.14em] text-subtle outline-none transition-colors duration-[350ms] ease-hello [@media(hover:hover)]:hover:bg-muted [@media(hover:hover)]:hover:text-foreground"
              >
                {locale.toUpperCase()}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[160px]">
                {LOCALE_CODES.map((loc) => (
                  <DropdownMenuItem
                    key={loc.code}
                    onClick={() => router.replace(withoutLocale || "/", { locale: loc.code })}
                    className={cn(locale === loc.code && "bg-muted text-foreground")}
                  >
                    <span className="flex-1">{loc.label}</span>
                    {locale === loc.code ? <span className="text-xs">✓</span> : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <ThemeToggle />
            <AccountMenu initialUser={initialUser} showProfileLink={showProfileLink} />

            {cta ? (
              cta.external ? (
                <a
                  href={cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "default", size: "sm" }), "ml-1")}
                >
                  {cta.label}
                </a>
              ) : (
                <Link
                  href={cta.href}
                  className={cn(buttonVariants({ variant: "default", size: "sm" }), "ml-1")}
                >
                  {cta.label}
                </Link>
              )
            ) : null}
          </div>

          <MobileMenu
            items={resolved}
            brand={brand}
            initialUser={initialUser}
            cta={cta}
            showProfileLink={showProfileLink}
          />
        </div>
      </div>
    </header>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Link, useRouter } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { LocaleDropdown } from "@/components/locale-switcher";

const defaultNavLinks = [
  { href: "/", label: "Home", tkey: "home", icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10", is_visible: true },
  { href: "/projects", label: "Projects", tkey: "projects", icon: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z", is_visible: true },
  { href: "/journey", label: "Journey", tkey: "experience", icon: "M2 7h20v14H2z M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16", is_visible: true },
  { href: "/tools", label: "Tools", tkey: "tools", icon: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z", is_visible: true },
  { href: "/blog", label: "Thoughts", tkey: "thoughts", icon: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z", is_visible: true },
];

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

interface User {
  id: string;
  name: string;
  role: string;
  avatar_url: string;
}

interface NavLinkItem {
  href: string;
  label: string;
  tkey?: string;
  icon: string;
  is_visible?: boolean;
}

function getInitials(name: string) {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function isExternalUrl(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function getHashId(href: string): string | null {
  const idx = href.indexOf("#");
  return idx >= 0 ? href.slice(idx + 1) : null;
}

export function Navigation({ user, locale, navLinks }: { user?: User | null; locale: string; navLinks?: NavLinkItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("nav");
  const { logout } = useAuth();

  const links = useMemo(
    () => (navLinks && navLinks.length > 0 ? navLinks : defaultNavLinks).filter((l) => l.is_visible !== false),
    [navLinks]
  );

  // Strip /{locale} prefix for accurate root/route comparison
  const barePathname = pathname.replace(/^\/(en|id|fr|es|de)(?=\/|$)/, "") || "/";

  const [activeHash, setActiveHash] = useState<string>("");
  const containerRef = useRef<HTMLDivElement>(null);
  const hlRef = useRef<HTMLSpanElement>(null);

  // Scroll-spy for section hash links on homepage
  useEffect(() => {
    if (barePathname !== "/") {
      setActiveHash("");
      return;
    }

    const hashIds = links.map((l) => getHashId(l.href)).filter((id): id is string => Boolean(id));
    if (hashIds.length === 0) return;

    const syncFromHash = () => {
      const h = window.location.hash.replace(/^#/, "");
      setActiveHash(hashIds.includes(h) ? h : "");
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);

    const onScrollTop = () => {
      if (window.scrollY < 140) setActiveHash("");
    };
    window.addEventListener("scroll", onScrollTop, { passive: true });

    const els = hashIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (els.length === 0) {
      return () => {
        window.removeEventListener("hashchange", syncFromHash);
        window.removeEventListener("scroll", onScrollTop);
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 140) {
          setActiveHash("");
          return;
        }
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveHash(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -58% 0px", threshold: 0 }
    );
    els.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("scroll", onScrollTop);
    };
  }, [barePathname, links]);

  const isLinkActive = useCallback(
    (href: string) => {
      if (isExternalUrl(href)) return false;
      const hashId = getHashId(href);
      if (hashId) {
        return barePathname === "/" && activeHash === hashId;
      }
      if (href === "/") {
        return barePathname === "/" && !activeHash;
      }
      return barePathname === href || barePathname.startsWith(`${href}/`);
    },
    [barePathname, activeHash]
  );

  const placeHighlightOn = useCallback((target: HTMLElement | null) => {
    const hl = hlRef.current;
    if (!hl) return;
    if (!target) {
      hl.style.opacity = "0";
      return;
    }
    const hidden = hl.style.opacity !== "1";
    if (hidden) hl.style.transition = "opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)";
    hl.style.width = `${target.offsetWidth}px`;
    hl.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
    void hl.offsetWidth;
    hl.style.opacity = "1";
    if (hidden) {
      requestAnimationFrame(() => {
        if (hl) hl.style.transition = "";
      });
    }
  }, []);

  const syncToActive = useCallback(() => {
    const activeEl = containerRef.current?.querySelector<HTMLElement>('[data-active="true"]') ?? null;
    placeHighlightOn(activeEl);
  }, [placeHighlightOn]);

  useEffect(() => {
    syncToActive();
    window.addEventListener("resize", syncToActive);
    return () => window.removeEventListener("resize", syncToActive);
  }, [syncToActive, barePathname, activeHash, locale]);

  async function handleLogout() {
    await logout();
  }

  return (
    <nav className="flex items-center gap-1.5 px-2.5 py-2 rounded-full border border-white/10 bg-[#0c0c0d]/80 backdrop-blur-xl max-w-[calc(100vw-1.5rem)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div ref={containerRef} className="relative flex items-center gap-1" onMouseLeave={syncToActive}>
        <span
          ref={hlRef}
          aria-hidden="true"
          style={{
            opacity: 0,
            transition:
              "transform 480ms cubic-bezier(0.16, 1, 0.3, 1), width 480ms cubic-bezier(0.16, 1, 0.3, 1), opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-white/12"
        />
        {links.map((link) => {
          const isActive = isLinkActive(link.href);
          const hashId = getHashId(link.href);
          const tkey = link.tkey || HREF_TKEYS[link.href];
          const label = tkey ? t(tkey) : link.label;
          const linkClass = cn(
            buttonVariants({ variant: "ghost" }),
            "relative z-10 h-10 sm:h-11 min-w-10 sm:min-w-11 shrink-0 gap-2 rounded-full px-2.5 sm:px-3 hover:bg-transparent",
            isActive ? "text-white" : "text-white/65 hover:text-white"
          );
          const content = (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 shrink-0">
                <path d={link.icon} />
              </svg>
              <span className="hidden xl:inline text-sm whitespace-nowrap">{label}</span>
            </>
          );
          return isExternalUrl(link.href) ? (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              onMouseEnter={(e) => placeHighlightOn(e.currentTarget)}
              onFocus={(e) => placeHighlightOn(e.currentTarget)}
              className={linkClass}
            >
              {content}
            </a>
          ) : (
            <Link
              key={link.href}
              href={link.href as any}
              aria-current={isActive ? "page" : undefined}
              data-active={isActive ? "true" : "false"}
              aria-label={label}
              title={label}
              onClick={() => {
                if (hashId) setActiveHash(hashId);
                else if (link.href === "/") setActiveHash("");
              }}
              onMouseEnter={(e) => placeHighlightOn(e.currentTarget)}
              onFocus={(e) => placeHighlightOn(e.currentTarget)}
              className={linkClass}
            >
              {content}
            </Link>
          );
        })}
      </div>

      <div className="h-5 w-px shrink-0 bg-white/10 mx-0.5 sm:mx-1" />

      {user ? (
        <>
          <LocaleDropdown />
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={user.name} className="flex items-center gap-2 p-1.5 rounded-full hover:bg-white/5 transition-colors outline-none shrink-0">
              <Avatar className="size-8">
                <AvatarImage src={user.avatar_url} alt={user.name} />
                <AvatarFallback className="bg-white/10 text-white text-xs font-medium">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 text-white/50">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {user.role === "admin" ? t("administrator") : t("user")}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/profile")}>
                <svg className="size-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                {t("profile")}
              </DropdownMenuItem>
              {user.role === "admin" && (
                <DropdownMenuItem onClick={() => (window.location.href = "https://admin.revy.my.id")}>
                  <svg className="size-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                  {t("admin")}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <svg className="size-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                {t("logout")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      ) : (
        <>
          <Link href="/login" aria-label={t("login")} className={cn(buttonVariants({ variant: "ghost" }), "h-10 sm:h-11 min-w-10 sm:min-w-11 shrink-0 rounded-full px-2.5 sm:px-3 flex items-center gap-2 whitespace-nowrap text-white/75 hover:text-white hover:bg-white/5")}>
            <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            <span className="hidden sm:inline text-sm">{t("login")}</span>
          </Link>
          <LocaleDropdown />
        </>
      )}
    </nav>
  );
}

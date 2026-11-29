import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { jwtVerify } from "jose";

const intlMiddleware = createMiddleware(routing);

// Match all configured locales dynamically (en|id|fr|es|de)
const LOCALE_PATTERN = new RegExp(`^\\/(${routing.locales.join("|")})(\\/.*)?$`);

// Paths that bypass page-settings checks entirely
const BYPASS_PREFIXES = [
  "/api/",
  "/_next/",
  "/maintenance",
  "/coming-soon",
  "/favicon",
  "/robots",
  "/sitemap",
];

async function getUserFromRequest(request: NextRequest): Promise<{ role: string } | null> {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error("[proxy] JWT_SECRET is not set — rejecting session");
      return null;
    }
    const session = request.cookies.get("session")?.value;
    if (!session) return null;
    const { payload } = await jwtVerify(session, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });
    return { role: (payload.role as string) || "user" };
  } catch {
    return null;
  }
}

// Fetch page settings from Supabase with 30s cache.
// Returns null on network/DB failure so callers can fail-closed for protected routes.
async function fetchPageSettings(): Promise<Record<string, { status: string; access_role: string }> | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/page_settings?select=path,status,access_role`,
      {
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
        },
        next: { revalidate: 30 },
      }
    );
    if (!res.ok) return null;
    const data: { path: string; status: string; access_role: string }[] = await res.json();
    return Object.fromEntries(data.map((p) => [p.path, { status: p.status, access_role: p.access_role }]));
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bypass system paths
  if (BYPASS_PREFIXES.some((p) => pathname.startsWith(p))) {
    return intlMiddleware(request);
  }

  // Strip locale prefix to get base path: /en/blog → /blog, /fr/sandbox → /sandbox, /en → /
  const localeMatch = pathname.match(LOCALE_PATTERN);
  const basePath = localeMatch ? (localeMatch[2] || "/") : pathname;
  const locale = localeMatch?.[1] || routing.defaultLocale;

  // Admin and Sandbox routes are always admin-only and fail-closed regardless of page_settings availability.
  if (basePath.startsWith("/sandbox") || basePath.startsWith("/admin")) {
    const user = await getUserFromRequest(request);
    if (user?.role !== "admin") {
      return NextResponse.rewrite(new URL(`/${locale}/not-found`, request.url));
    }
  }

  // Skip login/register from access checks
  const authPaths = ["/login", "/register"];
  if (!authPaths.includes(basePath)) {
    const settings = await fetchPageSettings();
    const pageSetting = settings?.[basePath];

    if (pageSetting) {
      const { status, access_role } = pageSetting;

      // Status checks
      if (status === "hidden") {
        return NextResponse.rewrite(new URL(`/${locale}/not-found`, request.url));
      }
      if (status === "maintenance") {
        return NextResponse.rewrite(new URL("/maintenance", request.url));
      }
      if (status === "coming_soon") {
        return NextResponse.rewrite(new URL("/coming-soon", request.url));
      }

      // Role checks (only for live pages)
      if (status === "live" && access_role !== "public") {
        const user = await getUserFromRequest(request);

        if (!user) {
          const loginUrl = new URL(`/${locale}/login`, request.url);
          loginUrl.searchParams.set("redirect", pathname);
          return NextResponse.redirect(loginUrl);
        }

        if (access_role === "admin" && user.role !== "admin") {
          return NextResponse.rewrite(new URL(`/${locale}/not-found`, request.url));
        }
      }
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|icon|apple-icon|og|opengraph-image|twitter-image|art/.*).*)",
  ],
};

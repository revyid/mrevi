import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

const BASE_URL = "https://www.revy.my.id";

const PRIVATE_LOCALE_PATHS = ["admin", "profile", "login", "register", "sandbox"];

export default function robots(): MetadataRoute.Robots {
  const localizedDisallows = routing.locales.flatMap((locale) =>
    PRIVATE_LOCALE_PATHS.map((segment) => `/${locale}/${segment}`)
  );

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          ...localizedDisallows,
          "/coming-soon",
          "/maintenance",
          "/sandbox",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}

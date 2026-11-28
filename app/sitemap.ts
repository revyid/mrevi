import type { MetadataRoute } from "next";
import { getDb } from "@/lib/db";
import { routing } from "@/i18n/routing";

const BASE_URL = "https://www.revy.my.id";

function buildLanguageAlternates(path: string): Record<string, string> {
  const langs: Record<string, string> = {};
  for (const locale of routing.locales) {
    langs[locale] = `${BASE_URL}/${locale}${path}`;
  }
  langs["x-default"] = `${BASE_URL}/${routing.defaultLocale}${path}`;
  return langs;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "",          changeFrequency: "weekly",  priority: 1.0 },
    { path: "/projects", changeFrequency: "weekly",  priority: 0.9 },
    { path: "/journey",  changeFrequency: "monthly", priority: 0.8 },
    { path: "/tools",    changeFrequency: "monthly", priority: 0.7 },
    { path: "/blog",     changeFrequency: "weekly",  priority: 0.8 },
    { path: "/contact",  changeFrequency: "yearly",  priority: 0.5 },
    { path: "/privacy",  changeFrequency: "yearly",  priority: 0.3 },
    { path: "/terms",    changeFrequency: "yearly",  priority: 0.3 },
    { path: "/about",    changeFrequency: "yearly",  priority: 0.4 },
  ];

  // Static pages across all configured locales with hreflang alternates
  const staticPages: MetadataRoute.Sitemap = staticRoutes.flatMap(({ path, changeFrequency, priority }) => {
    const languages = buildLanguageAlternates(path);
    return routing.locales.map((locale) => ({
      url: `${BASE_URL}/${locale}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });

  // Dynamic blog posts across all configured locales with hreflang alternates
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const db = getDb();
    const { data: posts } = await db
      .from("blog_posts")
      .select("slug, updated_at")
      .order("sort_order");

    if (posts) {
      blogPages = posts.flatMap((post: { slug: string; updated_at: string }) => {
        const path = `/blog/${post.slug}`;
        const languages = buildLanguageAlternates(path);
        const lastModified = new Date(post.updated_at);
        return routing.locales.map((locale) => ({
          url: `${BASE_URL}/${locale}${path}`,
          lastModified,
          changeFrequency: "monthly" as const,
          priority: 0.7,
          alternates: { languages },
        }));
      });
    }
  } catch {
    // DB unavailable during build — skip dynamic pages
  }

  return [...staticPages, ...blogPages];
}

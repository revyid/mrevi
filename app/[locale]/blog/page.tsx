import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getBlogPosts } from "@/app/actions/content";

const BASE_URL = "https://www.revy.my.id";

export const metadata: Metadata = {
  title: "Blog — M. Revi Ramadhan",
  description: "Design thoughts, tutorials, and insights on software engineering by M. Revi Ramadhan.",
  openGraph: {
    type: "website",
    url: `${BASE_URL}/en/blog`,
    title: "Blog — M. Revi Ramadhan",
    description: "Design thoughts, tutorials, and insights on software engineering.",
    images: [
      { url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Blog — M. Revi Ramadhan" },
    ],
  },
  twitter: { card: "summary_large_image", title: "Blog — M. Revi Ramadhan", description: "Design thoughts and insights.", images: [`${BASE_URL}/og`] },
  alternates: { canonical: `${BASE_URL}/en/blog` },
};

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("blog");
  const posts = await getBlogPosts(locale);

  return (
    <div className="space-y-16 lg:space-y-24 w-full">
      <ScrollReveal>
        <section id="section-blog-intro" className="section-blog-intro pt-8 pb-4">
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[90px] font-bold uppercase leading-[0.95] tracking-tight font-heading text-center lg:text-left">
            <span className="block">{t("title")}</span>
            <span className="block text-muted-foreground/20">{t("titleSub")}</span>
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section id="section-blog-list" className="section-blog-list divide-y divide-border">
          {posts.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">{t("noPosts")}</p>
          ) : (
            posts.map((post: Record<string, unknown>) => (
              <Link
                key={post.id as string}
                href={`/blog/${post.slug as string}` as any}
                className="group flex items-start gap-4 sm:gap-6 py-6 first:pt-0 last:pb-0 rounded-lg px-2 -mx-2 hover:bg-white/[0.03] hover:pl-4 transition-[background-color,padding-left] duration-300 ease-[var(--hello-out)]"
              >
                <div className="shrink-0 mt-1 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-[opacity,transform] duration-300 ease-[var(--hello-out)]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="transform -rotate-45 text-accent">
                    <path d="M15 5l-1.41 1.41L18.17 11H2v2h16.17l-4.59 4.59L15 19l7-7-7-7z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="font-semibold text-[20px] sm:text-[24px] group-hover:text-accent transition-colors duration-300 ease-[var(--hello-out)] font-heading">
                    {post.title as string}
                  </h3>
                  <p className="text-muted-foreground text-[14px] sm:text-[16px] line-clamp-2">
                    {post.excerpt as string}
                  </p>
                  <p className="text-muted-foreground text-[13px] sm:hidden pt-1">{post.date as string} · {post.read_time as string}</p>
                </div>
                <div className="shrink-0 text-right hidden sm:block pl-4">
                  <p className="text-foreground text-[16px] font-medium">{post.date as string}</p>
                  <p className="text-muted-foreground text-[16px] mt-0.5">{post.read_time as string}</p>
                </div>
              </Link>
            ))
          )}
        </section>
      </ScrollReveal>
    </div>
  );
}

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ScrollReveal";
import { BlogCollection, type BlogItem } from "@/components/collection-list";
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
    images: [{ url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Blog — M. Revi Ramadhan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog — M. Revi Ramadhan",
    description: "Design thoughts and insights.",
    images: [`${BASE_URL}/og`],
  },
  alternates: { canonical: `${BASE_URL}/en/blog` },
};

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const tCommon = await getTranslations("common");
  const raw = await getBlogPosts(locale);

  const items: BlogItem[] = raw.map((post: Record<string, unknown>) => ({
    id: String(post.id ?? ""),
    slug: String(post.slug ?? ""),
    title: String(post.title ?? ""),
    excerpt: post.excerpt ? String(post.excerpt) : undefined,
    date: post.date ? String(post.date) : undefined,
    read_time: post.read_time ? String(post.read_time) : undefined,
    category: post.category ? String(post.category) : undefined,
  }));

  return (
    <div className="space-y-12">
      <ScrollReveal>
        <section id="section-blog-intro" className="pt-4">
          <p className="cap mb-3">Notes &amp; writing</p>
          <h1 className="serif text-[clamp(48px,9vw,96px)] leading-[0.96] text-foreground">
            Thoughts<em>.</em>
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section id="section-blog-list">
          <BlogCollection items={items} searchPlaceholder={`${tCommon("search")}...`} />
        </section>
      </ScrollReveal>
    </div>
  );
}

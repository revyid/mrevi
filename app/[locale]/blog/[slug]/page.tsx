import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getBlogPost, getBlogPosts } from "@/app/actions/content";
import sanitizeHtml from "sanitize-html";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbCurrent, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { ListRow } from "@/components/ui/list-row";
import { CopyLinkButton } from "@/components/copy-link-button";

const BASE_URL = "https://www.revy.my.id";

// blog_posts.content is written via service-role (mrevi admin app, admin
// backoffice, seed scripts), so it is untrusted at render time: drop
// interactive/form elements and all attributes except a safe allowlist.
const allowedTags = sanitizeHtml.defaults.allowedTags.filter(
  (t) => !["form", "input", "button", "textarea", "select", "option", "style", "template"].includes(t)
);
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags,
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    "*": ["class", "id"],
    a: [...(sanitizeHtml.defaults.allowedAttributes.a || []), "rel"],
  },
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  slug: string;
  date: string;
  read_time: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const post = (await getBlogPost(slug, locale)) as BlogPost | null;
  if (!post) return { title: "Post Not Found" };

  const url = `${BASE_URL}/${locale}/blog/${slug}`;
  return {
    title: `${post.title} - M. Revi Ramadhan`,
    description: post.excerpt,
    authors: [{ name: "M. Revi Ramadhan", url: BASE_URL }],
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      authors: ["M. Revi Ramadhan"],
      images: [
        {
          url: `${BASE_URL}/og/blog/${slug}`,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [`${BASE_URL}/og/blog/${slug}`],
    },
    alternates: { canonical: url },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const [t, tNav, post, allPosts] = await Promise.all([
    getTranslations("blog"),
    getTranslations("nav"),
    getBlogPost(slug, locale) as Promise<BlogPost | null>,
    getBlogPosts(locale) as Promise<BlogPost[]>,
  ]);

  if (!post) notFound();

  const currentIdx = allPosts.findIndex((p) => p.slug === slug);
  const prevPost = currentIdx > 0 ? allPosts[currentIdx - 1] : null;
  const nextPost = currentIdx >= 0 && currentIdx < allPosts.length - 1 ? allPosts[currentIdx + 1] : null;

  return (
    <article className="min-w-0 space-y-10 pt-4">
      <Breadcrumb>
        <Link href="/" className="transition-colors duration-[300ms] ease-hello hover:text-foreground">
          {tNav("home")}
        </Link>
        <BreadcrumbSeparator />
        <Link href="/blog" className="transition-colors duration-[300ms] ease-hello hover:text-foreground">
          {tNav("thoughts")}
        </Link>
        <BreadcrumbSeparator />
        <BreadcrumbCurrent className="truncate max-w-[260px] sm:max-w-[420px]">
          {post.title}
        </BreadcrumbCurrent>
      </Breadcrumb>

      <header className="space-y-5 border-b border-border pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {post.date ? <Badge className="tabular-nums">{post.date}</Badge> : null}
            {post.read_time ? <span className="cap">{post.read_time}</span> : null}
          </div>
          <CopyLinkButton
            label={locale === "id" ? "Salin tautan" : "Copy link"}
            copiedLabel={locale === "id" ? "Tautan disalin" : "Link copied"}
          />
        </div>

        <h1 className="serif text-[clamp(36px,7vw,68px)] leading-[1.04] text-foreground break-words">
          {post.title}
        </h1>

        {post.excerpt ? (
          <p className="max-w-[56ch] text-base leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        ) : null}
      </header>

      <div className="max-w-[62ch] text-[16px] sm:text-[17px] leading-[1.7] text-foreground space-y-5 [&_h2]:serif [&_h2]:text-3xl [&_h2]:leading-[1.12] [&_h2]:mt-10 [&_h2]:mb-3 [&_h3]:font-sans [&_h3]:text-xl [&_h3]:font-medium [&_h3]:mt-8 [&_h3]:mb-2 [&_p]:text-muted-foreground [&_a]:tlink [&_a]:text-foreground [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 [&_li]:text-muted-foreground [&_blockquote]:border-l [&_blockquote]:border-input [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_pre]:rounded-2xl [&_pre]:border [&_pre]:border-border [&_pre]:bg-card [&_pre]:p-4 [&_pre]:text-sm [&_pre]:overflow-x-auto [&_code]:font-mono [&_code]:text-[0.9em] [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_img]:max-w-full [&_img]:rounded-2xl [&_img]:border [&_img]:border-border">
        {post.content ? (
          <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content, SANITIZE_OPTIONS) }} />
        ) : (
          <p>{post.excerpt}</p>
        )}
      </div>

      <nav aria-label="Post navigation" className="border-t border-border pt-8 space-y-6">
        {(prevPost || nextPost) ? (
          <div className="border-t border-border">
            {prevPost ? (
              <Link href={`/blog/${prevPost.slug}` as never} className="block outline-none">
                <ListRow>
                  <div className="flex min-w-0 items-center gap-3">
                    <ArrowLeft className="size-4 shrink-0 text-subtle transition-transform duration-[400ms] ease-hello group-hover/row:-translate-x-1 group-hover/row:text-foreground" />
                    <div className="min-w-0">
                      <p className="cap">{locale === "id" ? "Sebelumnya" : "Previous"}</p>
                      <p className="truncate font-sans text-base font-medium text-foreground">
                        {prevPost.title}
                      </p>
                    </div>
                  </div>
                </ListRow>
              </Link>
            ) : null}

            {nextPost ? (
              <Link href={`/blog/${nextPost.slug}` as never} className="block outline-none">
                <ListRow>
                  <div className="min-w-0 flex-1">
                    <p className="cap">{locale === "id" ? "Berikutnya" : "Next"}</p>
                    <p className="truncate font-sans text-base font-medium text-foreground">
                      {nextPost.title}
                    </p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-subtle transition-transform duration-[400ms] ease-hello group-hover/row:translate-x-1 group-hover/row:text-foreground" />
                </ListRow>
              </Link>
            ) : null}
          </div>
        ) : null}

        <div>
          <Link href="/blog" className="tlink inline-flex items-center gap-2 text-sm text-foreground">
            <ArrowLeft className="size-3.5" />
            {t("backToAllPosts")}
          </Link>
        </div>
      </nav>
    </article>
  );
}

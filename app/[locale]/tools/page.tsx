import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ToolsCollection, type ToolItem } from "@/components/collection-list";
import { getTools } from "@/app/actions/content";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.revy.my.id";

export const metadata: Metadata = {
  title: "Tools — M. Revi Ramadhan",
  description: "The tools and services M. Revi Ramadhan uses for design, development, and productivity.",
  openGraph: {
    type: "website",
    url: `${BASE_URL}/en/tools`,
    title: "Tools — M. Revi Ramadhan",
    description: "Design and dev tools used by M. Revi Ramadhan.",
    images: [{ url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Tools — M. Revi Ramadhan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tools — M. Revi Ramadhan",
    description: "Design and dev tools used by M. Revi Ramadhan.",
    images: [`${BASE_URL}/og`],
  },
  alternates: { canonical: `${BASE_URL}/en/tools` },
};

export default async function ToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const tCommon = await getTranslations("common");
  const raw = await getTools(locale);

  const items: ToolItem[] = raw.map((tool: Record<string, unknown>) => ({
    id: String(tool.id ?? ""),
    name: String(tool.name ?? ""),
    category: tool.category ? String(tool.category) : undefined,
    href: tool.href ? String(tool.href) : undefined,
    icon: tool.icon ? String(tool.icon) : undefined,
  }));

  return (
    <div className="space-y-12">
      <ScrollReveal>
        <section id="section-tools-intro" className="pt-4">
          <p className="cap mb-3">Stack &amp; utilities</p>
          <h1 className="serif text-[clamp(48px,9vw,96px)] leading-[0.96] text-foreground">
            Tools<em>.</em>
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section id="section-tools-list">
          <ToolsCollection items={items} searchPlaceholder={`${tCommon("search")}...`} />
        </section>
      </ScrollReveal>
    </div>
  );
}

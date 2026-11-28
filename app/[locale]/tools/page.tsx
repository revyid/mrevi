import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ScrollReveal";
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
    images: [
      { url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Tools — M. Revi Ramadhan" },
    ],
  },
  twitter: { card: "summary_large_image", title: "Tools — M. Revi Ramadhan", description: "Design and dev tools used by M. Revi Ramadhan.", images: [`${BASE_URL}/og`] },
  alternates: { canonical: `${BASE_URL}/en/tools` },
};

export default async function ToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("tools");
  const tools = await getTools(locale);

  return (
    <div className="space-y-16 lg:space-y-24 w-full">
      <ScrollReveal>
        <section id="section-tools-intro" className="section-tools-intro pt-8 pb-4">
          <h1 className="serif text-5xl sm:text-6xl md:text-7xl lg:text-[84px] leading-[0.98] text-center lg:text-left">
            <span className="block">{t("title")}</span>
            <em className="block">{t("titleSub")}</em>
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section id="section-tools-list" className="section-tools-list grid grid-cols-1 sm:grid-cols-2 gap-3">
          {tools.map((tool: Record<string, unknown>) => (
            <a
              key={tool.id as string}
              href={tool.href as string}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 p-4 rounded-2xl border border-border bg-card [@media(hover:hover)]:hover:border-input [@media(hover:hover)]:hover:bg-muted transition-[border-color,background-color] duration-[400ms] ease-hello"
            >
              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-border">
                <img src={tool.icon as string} alt={tool.name as string} className="w-full h-full object-cover" loading="lazy" />
              </div>
              <div>
                <h3 className="font-sans font-medium text-[14px] sm:text-[16px] text-foreground">
                  {tool.name as string}
                </h3>
                <p className="text-muted-foreground text-[12px] sm:text-[14px] mt-0.5">{tool.category as string}</p>
              </div>
            </a>
          ))}
        </section>
      </ScrollReveal>
    </div>
  );
}

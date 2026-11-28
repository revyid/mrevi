import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getExperiences } from "@/app/actions/content";

const BASE_URL = "https://www.revy.my.id";

export const metadata: Metadata = {
  title: "Journey — M. Revi Ramadhan",
  description: "My learning journey as a student and self-taught developer — M. Revi Ramadhan, SMAN 1 Bungo, Indonesia.",
  openGraph: {
    type: "website",
    url: `${BASE_URL}/en/journey`,
    title: "Journey — M. Revi Ramadhan",
    description: "My learning journey as a student and self-taught developer.",
    images: [
      { url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Journey — M. Revi Ramadhan" },
    ],
  },
  twitter: { card: "summary_large_image", title: "Journey — M. Revi Ramadhan", description: "My learning journey as a student and self-taught developer.", images: [`${BASE_URL}/og`] },
  alternates: { canonical: `${BASE_URL}/en/journey` },
};

export default async function JourneyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("journey");
  const experiences = await getExperiences(locale);

  return (
    <div className="space-y-16 lg:space-y-24 w-full">
      <ScrollReveal>
        <section id="section-journey-intro" className="section-journey-intro pt-8 pb-4">
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[90px] font-bold uppercase leading-[0.95] tracking-tight font-heading text-center lg:text-left">
            <span className="block">{t("title")}</span>
            <span className="block text-muted-foreground/20">{t("titleSub")}</span>
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section id="section-journey-list" className="section-journey-list divide-y divide-border">
          {experiences.map((e: Record<string, unknown>) => (
            <div
              key={e.id as string}
              className="group flex flex-col gap-3 py-6 first:pt-0 last:pb-0 rounded-lg px-2 -mx-2 hover:bg-white/[0.03] hover:pl-4 transition-[background-color,padding-left] duration-300 ease-[var(--hello-out)]"
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-[opacity,transform] duration-300 ease-[var(--hello-out)] mt-1">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#f46c38" className="transform -rotate-45">
                    <path d="M15 5l-1.41 1.41L18.17 11H2v2h16.17l-4.59 4.59L15 19l7-7-7-7z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <h3 className="font-semibold text-[22px] sm:text-[24px] text-foreground font-heading">{e.company as string}</h3>
                    <p className="text-muted-foreground text-[14px] sm:text-[16px] shrink-0">{e.period as string}</p>
                  </div>
                  <p className="text-muted-foreground text-[15px] sm:text-[16px] leading-relaxed">{e.description as string}</p>
                </div>
              </div>
            </div>
          ))}
        </section>
      </ScrollReveal>
    </div>
  );
}

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ScrollReveal";
import { JourneyCollection, type JourneyItem } from "@/components/collection-list";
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
    images: [{ url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Journey — M. Revi Ramadhan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Journey — M. Revi Ramadhan",
    description: "My learning journey as a student and self-taught developer.",
    images: [`${BASE_URL}/og`],
  },
  alternates: { canonical: `${BASE_URL}/en/journey` },
};

export default async function JourneyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const tCommon = await getTranslations("common");
  const raw = await getExperiences(locale);

  const items: JourneyItem[] = raw.map((e: Record<string, unknown>) => ({
    id: String(e.id ?? ""),
    company: String(e.company ?? ""),
    description: e.description ? String(e.description) : undefined,
    period: e.period ? String(e.period) : undefined,
    role: e.role ? String(e.role) : undefined,
  }));

  return (
    <div className="space-y-12">
      <ScrollReveal>
        <section id="section-journey-intro" className="pt-4">
          <p className="cap mb-3">Timeline</p>
          <h1 className="serif text-[clamp(48px,9vw,96px)] leading-[0.96] text-foreground">
            Journey<em>.</em>
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section id="section-journey-list">
          <JourneyCollection items={items} searchPlaceholder={`${tCommon("search")}...`} />
        </section>
      </ScrollReveal>
    </div>
  );
}

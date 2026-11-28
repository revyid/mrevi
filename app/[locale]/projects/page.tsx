import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ProjectsCollection, type ProjectItem } from "@/components/collection-list";
import { getProjects } from "@/app/actions/content";

const BASE_URL = "https://www.revy.my.id";

export const metadata: Metadata = {
  title: "Projects — M. Revi Ramadhan",
  description: "Projects by M. Revi Ramadhan — web apps and design work.",
  openGraph: {
    type: "website",
    url: `${BASE_URL}/en/projects`,
    title: "Projects — M. Revi Ramadhan",
    description: "Web apps and design work by M. Revi Ramadhan.",
    images: [{ url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Projects — M. Revi Ramadhan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects — M. Revi Ramadhan",
    description: "Selected projects by M. Revi Ramadhan.",
    images: [`${BASE_URL}/og`],
  },
  alternates: { canonical: `${BASE_URL}/en/projects` },
};

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const tCommon = await getTranslations("common");
  const raw = await getProjects(locale);

  const items: ProjectItem[] = raw.map((p: Record<string, unknown>) => ({
    id: String(p.id ?? ""),
    title: String(p.title ?? ""),
    subtitle: p.subtitle ? String(p.subtitle) : undefined,
    href: p.href ? String(p.href) : undefined,
    image: p.image ? String(p.image) : undefined,
    category: p.category ? String(p.category) : undefined,
  }));

  return (
    <div className="space-y-12">
      <ScrollReveal>
        <section id="section-projects-intro" className="pt-4">
          <p className="cap mb-3">Selected work</p>
          <h1 className="serif text-[clamp(48px,9vw,96px)] leading-[0.96] text-foreground">
            Projects<em>.</em>
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section id="section-projects-list">
          <ProjectsCollection items={items} searchPlaceholder={`${tCommon("search")}...`} />
        </section>
      </ScrollReveal>
    </div>
  );
}

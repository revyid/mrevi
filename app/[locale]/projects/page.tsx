import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ScrollReveal";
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
    images: [
      { url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Projects — M. Revi Ramadhan" },
    ],
  },
  twitter: { card: "summary_large_image", title: "Projects — M. Revi Ramadhan", description: "Selected projects by M. Revi Ramadhan.", images: [`${BASE_URL}/og`] },
  alternates: { canonical: `${BASE_URL}/en/projects` },
};

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("projects");
  const projects = await getProjects(locale);

  return (
    <div className="space-y-16 lg:space-y-24 w-full">
      <ScrollReveal>
        <section id="section-projects-intro" className="section-projects-intro pt-8 pb-4">
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[90px] font-bold uppercase leading-[0.95] tracking-tight font-heading text-center lg:text-left">
            <span className="block">{t("title")}</span>
            <span className="block text-muted-foreground/20">{t("titleSub")}</span>
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section id="section-projects-list" className="section-projects-list divide-y divide-border">
          {projects.map((p: Record<string, unknown>) => (
            <a
              key={p.id as string}
              href={p.href as string}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 sm:gap-6 py-5 first:pt-0 last:pb-0 rounded-lg px-2 -mx-2 hover:bg-white/[0.03] hover:pl-4 transition-[background-color,padding-left] duration-300 ease-[var(--hello-out)]"
            >
              <div className="shrink-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-[opacity,transform] duration-300 ease-[var(--hello-out)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#f46c38" className="transform -rotate-45">
                  <path d="M15 5l-1.41 1.41L18.17 11H2v2h16.17l-4.59 4.59L15 19l7-7-7-7z" />
                </svg>
              </div>
              <div className="shrink-0 w-[90px] h-[65px] sm:w-[130px] sm:h-[90px] rounded-xl overflow-hidden bg-muted border border-border">
                {(p.image as string) && (
                  <img
                    src={p.image as string}
                    alt={p.title as string}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-[var(--hello-out)]"
                    loading="lazy"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-[18px] sm:text-[24px] group-hover:text-primary transition-colors duration-300 ease-[var(--hello-out)] font-heading truncate">
                  {p.title as string}
                </h3>
                <p className="text-muted-foreground text-[14px] sm:text-[16px] mt-0.5 line-clamp-2">
                  {p.subtitle as string}
                </p>
              </div>
            </a>
          ))}
        </section>
      </ScrollReveal>
    </div>
  );
}

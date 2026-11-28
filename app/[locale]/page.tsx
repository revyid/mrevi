import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContactForm } from "@/components/contact-form";
import { ConsentReopen } from "@/components/consent-banner";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SoftSkillsAccordion, type SoftSkill } from "@/components/soft-skills-accordion";
import { getSettings, getProjects, getExperiences, getTools, getBlogPosts } from "@/app/actions/content";
import { getShowcaseDemos } from "@/app/actions/biz";

const BASE_URL = "https://www.revy.my.id";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const settings = await getSettings(locale);
  const name = settings.profile_name || "M. Revi Ramadhan";
  const title = settings.profile_title || "Software Engineer";
  const bio = settings.profile_bio || "Self-taught developer and student at SMAN 1 Bungo, Indonesia.";

  return {
    title: `${name} — ${title}`,
    description: bio,
    authors: [{ name, url: BASE_URL }],
    keywords: [
      "M. Revi Ramadhan", "Revi", "Muhammad Revi Ramadhan",
      "software engineer", "web developer", "portfolio",
      "SMAN 1 Bungo", "Indonesia", "Next.js",
    ],
    openGraph: {
      type: "website",
      url: BASE_URL,
      title: `${name} — ${title}`,
      description: bio,
      siteName: name,
      images: [
        { url: `${BASE_URL}/og`, width: 1200, height: 630, alt: `${name} — ${title}` },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} — ${title}`,
      description: bio,
      images: [`${BASE_URL}/og`],
    },
    alternates: {
      canonical: BASE_URL,
      languages: { "x-default": BASE_URL },
    },
  };
}

async function getData(locale: string) {
  const [projects, experiences, tools, blogPosts, showcaseDemos, settings] = await Promise.all([
    getProjects(locale),
    getExperiences(locale),
    getTools(locale),
    getBlogPosts(locale),
    getShowcaseDemos(locale),
    getSettings(locale),
  ]);
  return { projects, experiences, tools, blogPosts, showcaseDemos, settings };
}

function ArrowIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--accent-brand)" className="transform -rotate-45">
      <path d="M15 5l-1.41 1.41L18.17 11H2v2h16.17l-4.59 4.59L15 19l7-7-7-7z" />
    </svg>
  );
}

function SectionTitle({ lines }: { lines: [string, string] | [string] }) {
  return (
    <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-[90px] font-bold uppercase leading-[0.95] tracking-tight font-heading text-center lg:text-left">
      {lines[0]}
      {lines[1] && (
        <>
          <br />
          <span style={{ color: "rgba(182, 180, 189, 0.58)" }}>{lines[1]}</span>
        </>
      )}
    </h2>
  );
}

const LOCALE_HEADINGS: Record<string, {
  hero: [string, string];
  softSkills: [string, string];
  projects: [string, string];
  experience: [string, string];
  tools: [string, string];
  blog: [string, string];
  contact: [string, string];
}> = {
  id: {
    hero: ["SOFTWARE", "ENGINEER"],
    softSkills: ["KEMAMPUAN", "NON-TEKNIS"],
    projects: ["PROYEK", "TERBARU"],
    experience: ["RIWAYAT", "PENGALAMAN"],
    tools: ["TEKNOLOGI", "UTAMA"],
    blog: ["CATATAN", "TEKNIS"],
    contact: ["MARI BEKERJA", "SAMA."],
  },
  fr: {
    hero: ["INGÉNIEUR", "LOGICIEL"],
    softSkills: ["QUALITÉS", "HUMAINES"],
    projects: ["PROJETS", "RÉCENTS"],
    experience: ["MON", "PARCOURS"],
    tools: ["STACK", "TECHNIQUE"],
    blog: ["ARTICLES", "& NOTES"],
    contact: ["TRAVAILLONS", "ENSEMBLE."],
  },
  es: {
    hero: ["INGENIERO", "DE SOFTWARE"],
    softSkills: ["HABILIDADES", "BLANDAS"],
    projects: ["PROYECTOS", "RECIENTES"],
    experience: ["MI", "TRAYECTORIA"],
    tools: ["STACK", "TECNOLÓGICO"],
    blog: ["NOTAS", "Y BLOG"],
    contact: ["TRABAJEMOS", "JUNTOS."],
  },
  de: {
    hero: ["SOFTWARE", "ENTWICKLER"],
    softSkills: ["SOFT", "SKILLS"],
    projects: ["AKTUELLE", "PROJEKTE"],
    experience: ["MEIN", "WERDEGANG"],
    tools: ["TECH", "STACK"],
    blog: ["BLOG &", "EINBLICKE"],
    contact: ["LASS UNS", "STARTEN."],
  },
};

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("home");
  const lh = LOCALE_HEADINGS[locale];
  const tLegal = await getTranslations("legal");
  const tCommon = await getTranslations("common");
  const { projects, experiences, tools, blogPosts, showcaseDemos, settings } = await getData(locale);

  // Footer credit links (Credit 1 / Credit 2 — label + URL, set in the
  // admin Settings tab). Labels are stored WITH a prefix by admin
  // ("Made by Revy", "Dibuat oleh Revy", "Powered by Next.js", ...);
  // strip any known prefix and re-render with the localized one.
  const stripPrefix = (label: string, prefixes: string[]) => {
    let s = label.trim();
    for (const p of prefixes) {
      if (s.toLowerCase().startsWith(p.toLowerCase())) {
        s = s.slice(p.length).replace(/^[:\s]+/, "");
        break;
      }
    }
    return s.trim();
  };
  const credits = [
    {
      name: stripPrefix(settings.footer_credit_1_label || "", ["Made by", "Dibuat oleh"]),
      href: settings.footer_credit_1_href || "",
      prefix: tCommon("madeBy"),
    },
    {
      name: stripPrefix(settings.footer_credit_2_label || "", ["Powered by", "Didukung oleh"]),
      href: settings.footer_credit_2_href || "",
      prefix: tCommon("poweredBy"),
    },
  ].filter((c) => c.name && c.href);

  const name    = settings.profile_name   || "M. Revi Ramadhan";
  const title   = settings.profile_title  || "Software Engineer";
  const bio     = settings.profile_bio    || "Self-taught developer and student at SMAN 1 Bungo, Indonesia.";
  const avatar  = settings.profile_avatar || "";

  // Only show stats that the admin actually configured in site_settings —
  // no invented template numbers when the keys are empty.
  const stats = [
    { num: settings.stat_1_num, label: settings.stat_1_label || "" },
    { num: settings.stat_2_num, label: settings.stat_2_label || "" },
    { num: settings.stat_3_num, label: settings.stat_3_label || "" },
  ].filter((s) => s.num && s.num.trim());

  // Skill cards: render only what is configured (hide template placeholder texts).
  const skillCards = [
    {
      text: settings.skill_card_1_text || "",
      href: settings.skill_card_1_href || "/journey",
      type: (settings.skill_card_1_type as "accent" | "primary") || "accent",
    },
    {
      text: settings.skill_card_2_text || "",
      href: settings.skill_card_2_href || "/projects",
      type: (settings.skill_card_2_type as "accent" | "primary") || "primary",
    },
  ].filter((card) => card.text.trim());

  // Soft skills: same rule — only render what the admin configured. A skill
  // without a title has nothing to label the accordion row with, so it is
  // skipped. The slot count comes from admin (soft_skills_count) so entries
  // can be added and removed without a deploy.
  const softSkillCount = Math.min(
    Math.max(Number.parseInt(settings.soft_skills_count || "5", 10) || 0, 0),
    12,
  );
  const softSkills: SoftSkill[] = Array.from({ length: softSkillCount }, (_, i) => i + 1)
    .map((n) => ({
      title: settings[`soft_skill_${n}_title`] || "",
      short: settings[`soft_skill_${n}_short`] || "",
      long: settings[`soft_skill_${n}_long`] || "",
    }))
    .filter((s) => s.title.trim());

  // JSON-LD: Person schema for rich search results
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    alternateName: "Revi",
    description: bio,
    url: "https://www.revy.my.id",
    image: avatar,
    jobTitle: title,
    alumniOf: {
      "@type": "EducationalOrganization",
      name: "SMAN 1 Bungo",
      address: { "@type": "PostalAddress", addressCountry: "ID" },
    },
    address: { "@type": "PostalAddress", addressCountry: "ID" },
    sameAs: [
      settings.social_github    || "",
      settings.social_twitter   || "",
      settings.social_linkedin  || "",
      settings.social_instagram || "",
    ].filter((s) => s && s !== "#"),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escape '<' so DB-sourced schema strings cannot break out of the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, "\\u003c") }}
      />
    <div className="space-y-16 lg:space-y-24 w-full">
      {/* Hero */}
      <ScrollReveal>
      <section id="section-hero" className="section-hero pt-8 pb-4 flex flex-col justify-center text-center lg:text-left">
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[90px] font-bold uppercase leading-[0.95] tracking-tight mb-6 font-heading text-center lg:text-left">
          <span className="block">{lh ? lh.hero[0] : (settings.hero_title_1 || "DEVELOPER")}</span>
          {(lh ? lh.hero[1] : settings.hero_title_2) && (
            <span className="block" style={{ color: "rgba(182, 180, 189, 0.58)" }}>{lh ? lh.hero[1] : settings.hero_title_2}</span>
          )}
        </h1>
        <p className="text-muted-foreground text-[14px] sm:text-[16px] max-w-xl leading-relaxed mb-10 mx-auto lg:mx-0">
          {settings.hero_description || t("heroDescription")}
        </p>
        {stats.length > 0 && (
          <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto lg:mx-0 text-center lg:text-left">
            {stats.map((stat) => (
              <div key={stat.num} className="space-y-1">
                <p className="text-3xl sm:text-5xl md:text-6xl font-semibold leading-none tracking-tight font-heading">{stat.num}</p>
                {stat.label && stat.label.split("\n").map((line) => (
                  <p key={line} className="text-muted-foreground text-xs font-medium tracking-wider">{line}</p>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>
      </ScrollReveal>

      {/* Skill Cards */}
      {skillCards.length > 0 && (
      <ScrollReveal>
      <section id="section-skill-cards" className="section-skill-cards grid sm:grid-cols-2 gap-4">
        {skillCards.map((card) => {
          const isAccent = card.type === "accent";
          return (
            <div key={card.href} className={`relative flex flex-col justify-between gap-12 overflow-hidden rounded-2xl px-6 py-6 text-white ${isAccent ? "bg-gradient-to-br from-orange-500 to-orange-600" : "bg-gradient-to-br from-zinc-700 to-zinc-800 border border-white/10"}`}>
              <svg className="absolute -right-4 top-6 h-24 w-40 opacity-20" viewBox="0 0 200 100" fill="none">
                <path d={isAccent ? "M 0 60 C 40 10, 80 90, 130 30 S 220 20, 250 5" : "M 0 20 C 40 80, 80 5, 130 55 S 220 60, 250 90"} stroke={isAccent ? "white" : "currentColor"} strokeWidth="3" />
              </svg>
              {isAccent ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="relative opacity-80">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="relative opacity-80">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
                </svg>
              )}
              <div className="flex items-end justify-between gap-3 relative z-10">
                <p className="text-[13px] sm:text-[16px] font-medium leading-[120%] max-w-[70%]">{card.text}</p>
                <Link href={card.href as any} className={`shrink-0 w-10 h-10 flex items-center justify-center rounded-full border transition-[color,background-color,border-color,transform] duration-300 ease-[var(--hello-out)] active:scale-[0.97] ${isAccent ? "border-white/30 bg-white/10 hover:bg-white hover:text-accent" : "border-primary-foreground/30 bg-primary-foreground/10 hover:bg-primary-foreground hover:text-primary"}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M15 5l-1.41 1.41L18.17 11H2v2h16.17l-4.59 4.59L15 19l7-7-7-7z" /></svg>
                </Link>
              </div>
            </div>
          );
        })}
      </section>
      </ScrollReveal>
      )}

      {/* Soft Skills — collapsible trust signals, configured in admin -> Settings */}
      {softSkills.length > 0 && (
      <ScrollReveal>
      <section id="section-soft-skills" className="section-soft-skills space-y-6 sm:space-y-8">
        <SectionTitle lines={lh ? lh.softSkills : [settings.section_softskills_line1 || t("softSkillsTitle"), settings.section_softskills_line2 || t("softSkillsSub")]} />
        <SoftSkillsAccordion skills={softSkills} />
      </section>
      </ScrollReveal>
      )}

      {/* Projects */}
      <ScrollReveal>
      <section id="section-projects" className="section-projects space-y-8">
        <SectionTitle lines={lh ? lh.projects : [settings.section_projects_line1 || t("recentProjects"), settings.section_projects_line2 || t("recentProjectsSub")]} />
        <div className="divide-y divide-border">
          {projects.map((p: Record<string, unknown>) => (
            <a key={p.id as string} href={p.href as string} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 sm:gap-6 py-5 first:pt-0 last:pb-0 rounded-lg px-2 -mx-2 hover:bg-white/[0.03] hover:pl-4 transition-[background-color,padding-left] duration-300 ease-[var(--hello-out)]">
              <div className="shrink-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-[opacity,transform] duration-300 ease-[var(--hello-out)]"><ArrowIcon /></div>
              <div className="shrink-0 w-[90px] h-[68px] sm:w-[110px] sm:h-[80px] md:w-[130px] md:h-[90px] rounded-xl overflow-hidden bg-muted border border-border">
                <img src={p.image as string} alt={p.title as string} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-[var(--hello-out)]" loading="lazy" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-[18px] sm:text-[24px] group-hover:text-primary transition-colors duration-300 ease-[var(--hello-out)] font-heading">{p.title as string}</h3>
                <p className="text-muted-foreground text-[14px] sm:text-[16px] mt-0.5">{p.subtitle as string}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* Experience */}
      <ScrollReveal>
      <section id="section-experience" className="section-experience space-y-8">
        <SectionTitle lines={lh ? lh.experience : [settings.section_experience_line1 || t("experienceTitle"), settings.section_experience_line2 || t("experienceSub")]} />
        <div className="divide-y divide-border">
          {experiences.map((e: Record<string, unknown>) => (
            <div key={e.id as string} className="group flex flex-col sm:flex-row sm:items-center gap-4 py-6 first:pt-0 last:pb-0 rounded-lg px-2 -mx-2 hover:bg-white/[0.03] hover:pl-4 transition-[background-color,padding-left] duration-300 ease-[var(--hello-out)]">
              <div className="flex-1 min-w-0 space-y-1">
                <h3 className="font-semibold text-[18px] sm:text-[24px] text-foreground font-heading">{e.company as string}</h3>
                <p className="text-muted-foreground text-[14px] sm:text-[16px] leading-relaxed max-w-2xl">{e.description as string}</p>
              </div>
              <p className="text-muted-foreground text-[14px] sm:text-[16px] shrink-0 sm:text-right">{e.period as string}</p>
            </div>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* Tools */}
      <ScrollReveal>
      <section id="section-tools" className="section-tools space-y-8">
        <SectionTitle lines={lh ? lh.tools : [settings.section_tools_line1 || t("premiumTools"), settings.section_tools_line2 || t("premiumToolsSub")]} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tools.map((tool: Record<string, unknown>) => (
            <a key={tool.id as string} href={tool.href as string} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 p-4 rounded-lg hover:bg-white/[0.03] hover:pl-5 transition-[background-color,padding-left] duration-300 ease-[var(--hello-out)]">
              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                <img src={tool.icon as string} alt={tool.name as string} className="w-full h-full object-cover" loading="lazy" />
              </div>
              <div>
                <h3 className="font-semibold text-[14px] sm:text-[16px] group-hover:text-primary transition-colors duration-300 ease-[var(--hello-out)] font-heading">{tool.name as string}</h3>
                <p className="text-muted-foreground text-[12px] sm:text-[14px] mt-0.5">{tool.category as string}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* Blog */}
      <ScrollReveal>
      <section id="section-blog" className="section-blog space-y-8">
        <SectionTitle lines={lh ? lh.blog : [settings.section_blog_line1 || t("designThoughts"), settings.section_blog_line2 || t("designThoughtsSub")]} />
        <div className="divide-y divide-border">
          {blogPosts.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">{t("noPosts")}</p>
          ) : (
            blogPosts.map((p: Record<string, unknown>) => (
              <Link key={p.id as string} href={`/blog/${p.slug as string}` as any} className="group flex items-start sm:items-center gap-6 py-6 first:pt-0 last:pb-0 rounded-lg px-2 -mx-2 hover:bg-white/[0.03] hover:pl-4 transition-[background-color,padding-left] duration-300 ease-[var(--hello-out)]">
                <div className="shrink-0 mt-1 sm:mt-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-[opacity,transform] duration-300 ease-[var(--hello-out)]"><ArrowIcon /></div>
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="font-semibold text-[24px] group-hover:text-primary transition-colors duration-300 ease-[var(--hello-out)] font-heading">{p.title as string}</h3>
                  <p className="text-muted-foreground text-[16px] line-clamp-2 max-w-2xl">{p.excerpt as string}</p>
                </div>
                <div className="shrink-0 text-right hidden sm:block pl-4">
                  <p className="text-foreground text-[16px] font-medium">{p.date as string}</p>
                  <p className="text-muted-foreground text-[16px] mt-0.5">{p.read_time as string}</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
      </ScrollReveal>

      {/* Showcase — realtime business demos managed in the admin panel
          (Biz -> Demos tab, stored in site_settings key "showcase_demos" —
          the same "demo bisnis" data that powers the bisnis showcase
          landing). Section is hidden entirely when no demos exist. */}
      {showcaseDemos.length > 0 && (
      <ScrollReveal>
      <section id="section-showcase" className="section-showcase space-y-8">
        <SectionTitle lines={["SHOWCASE"]} />
        <div className="divide-y divide-border">
          {showcaseDemos.map((p) => {
            const inner = (
              <>
                {p.href ? (
                  <div className="shrink-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-[opacity,transform] duration-300 ease-[var(--hello-out)]"><ArrowIcon /></div>
                ) : null}
                <div className="shrink-0 w-[90px] h-[68px] sm:w-[110px] sm:h-[80px] md:w-[130px] md:h-[90px] rounded-xl overflow-hidden bg-muted border border-border">
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-[var(--hello-out)]" loading="lazy" />
                  ) : p.emoji ? (
                    <div className="w-full h-full flex items-center justify-center text-2xl">{p.emoji}</div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">{p.name}</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-[18px] sm:text-[24px] group-hover:text-primary transition-colors duration-300 ease-[var(--hello-out)] font-heading">{p.name}</h3>
                    {p.tag && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{p.tag}</span>
                    )}
                  </div>
                  {p.desc && (
                    <p className="text-muted-foreground text-[14px] sm:text-[16px] mt-0.5">{p.desc}</p>
                  )}
                </div>
              </>
            );
            const rowClass = "group flex items-center gap-3 sm:gap-6 py-5 first:pt-0 last:pb-0 rounded-lg -mx-2 px-2 hover:bg-white/[0.03] hover:pl-4 transition-[background-color,padding-left] duration-300 ease-[var(--hello-out)]";
            return p.href ? (
              <a key={p.id} href={p.href} target="_blank" rel="noopener noreferrer" className={rowClass}>
                {inner}
              </a>
            ) : (
              <div key={p.id} className={rowClass}>
                {inner}
              </div>
            );
          })}
        </div>
      </section>
      </ScrollReveal>
      )}

      {/* Contact */}
      <ScrollReveal>
      <section id="section-contact" className="section-contact space-y-8">
        <SectionTitle lines={lh ? lh.contact : [settings.section_contact_line1 || t("letsWork"), settings.section_contact_line2 || t("letsWorkSub")]} />
        <div className="max-w-xl mx-auto lg:mx-0">
          <ContactForm />
        </div>
      </section>
      </ScrollReveal>

      {/* Footer — legal links + credit links (Credit 1 / Credit 2) with plain-text fallback */}
      <footer className="py-8 text-center border-t border-border space-y-3">
        <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-2 text-sm text-muted-foreground">
          <FooterLegalLink href="/privacy" label={tLegal("privacyLabel")} />
          <span className="opacity-40" aria-hidden="true">|</span>
          <FooterLegalLink href="/terms" label={tLegal("termsLabel")} />
          <span className="opacity-40" aria-hidden="true">|</span>
          <ConsentReopen />
        </nav>
        <p className="text-muted-foreground text-[16px]">
          {credits.length > 0
            ? credits.map((c, i) => (
                <span key={c.href}>
                  {i > 0 && <span className="mx-2 opacity-40">|</span>}
                  <a href={c.href} target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
                    {c.prefix} {c.name}
                  </a>
                </span>
              ))
            : settings.footer_text || `© ${new Date().getFullYear()} revy.my.id`}
        </p>
      </footer>
    </div>
    </>
  );
}

// Legal pages all carry the drafting-review banner; kept in one small helper.
function FooterLegalLink({ href, label }: { href: string; label: string }) {
  return <Link href={href as any} className="min-h-11 min-w-11 px-1 inline-flex items-center justify-center hover:text-foreground transition-colors">{label}</Link>;
}

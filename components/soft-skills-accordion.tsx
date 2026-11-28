import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export interface SoftSkill {
  title: string;
  short: string;
  long: string;
}

export function SoftSkillsAccordion({ skills }: { skills: SoftSkill[] }) {
  if (skills.length === 0) return null;

  return (
    <Accordion>
      {skills.map((skill, i) => (
        <AccordionItem key={i} value={`soft-skill-${i}`}>
          <AccordionTrigger className="px-0 py-4 sm:py-5 text-[15px] sm:text-[18px] font-sans font-medium text-foreground">
            {skill.title}
          </AccordionTrigger>
          <AccordionContent className="px-0 pb-5 sm:pb-6 text-[14px] sm:text-[16px] leading-relaxed text-muted-foreground">
            {skill.long || skill.short}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

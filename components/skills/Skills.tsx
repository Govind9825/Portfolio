import { Section } from "@/components/ui/Section";
import { skillsCopy } from "@/content/closing";
import { skillGroups } from "@/content/skills";
import { SkillRows } from "./SkillRows";

export function Skills() {
  return (
    <Section id="skills" tone="dark" label={skillsCopy.label} className="section">
      <div className="wrap">
        <h2 data-build="heading" className="display-lg max-w-[12ch]">{skillsCopy.heading}</h2>
        <SkillRows groups={skillGroups} />
      </div>
    </Section>
  );
}

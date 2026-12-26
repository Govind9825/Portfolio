import type { Content, SectionId } from "@/content";
import type { PageConfig } from "@/lib/page-config";
import { Hero } from "./Hero";
import { About } from "./About";
import { Projects } from "./Projects";
import { Skills } from "./Skills";
import { Experience } from "./Experience";
import { Contact } from "./Contact";

type Props = { content: Content; config: PageConfig };

/** Renders sections in config.sectionOrder. Engine reorders; this stays dumb. */
export function PageSections({ content, config }: Props) {
  const brief = config.density === "brief";
  const render: Record<SectionId, () => React.ReactNode> = {
    hero: () => <Hero profile={content.profile} hero={config.hero} />,
    about: () => <About profile={content.profile} />,
    projects: () => <Projects projects={content.projects} ranking={config.projects} brief={brief} />,
    skills: () => <Skills groups={content.skills} />,
    experience: () => <Experience items={content.experience} />,
    contact: () => <Contact profile={content.profile} />,
  };
  return (
    <>
      {config.sectionOrder.map((id) => (
        <div key={id}>{render[id]()}</div>
      ))}
    </>
  );
}

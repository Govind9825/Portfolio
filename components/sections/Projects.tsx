import type { Project } from "@/content";
import type { PageConfig } from "@/lib/page-config";
import { Section } from "@/components/ui/Section";
import { ProjectCard } from "./ProjectCard";

type Props = { projects: Project[]; ranking: PageConfig["projects"]; brief: boolean };

export function Projects({ projects, ranking, brief }: Props) {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const ordered = ranking.map((r) => byId.get(r.id)).filter((p): p is Project => Boolean(p));

  return (
    <Section
      id="projects"
      title="Selected work"
      intro="Agents, pipelines and interfaces. Most of it shipped at Calyb AI."
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {ordered.map((p, i) => (
          <ProjectCard key={p.id} project={p} rank={i + 1} brief={brief} />
        ))}
      </div>
    </Section>
  );
}

import type { Content, SectionId } from "@/content";

export type ThemeId = "default" | "ai" | "frontend" | "design";
/** network = default, dense = AI/ML, grid = frontend, orbit = 3D/design, calm = brief. */
export type SceneState = "network" | "dense" | "grid" | "orbit" | "calm";

/** What the page renders. agent-engine produces this from a workflow. */
export type PageConfig = {
  sectionOrder: SectionId[];
  projects: { id: string; score: number }[];
  hero: { headline: string; sub: string };
  theme: ThemeId;
  scene: SceneState;
  density: "full" | "brief";
};

export const DEFAULT_ORDER: SectionId[] = [
  "hero",
  "about",
  "projects",
  "skills",
  "experience",
  "contact",
];

export function defaultPageConfig(content: Content): PageConfig {
  return {
    sectionOrder: DEFAULT_ORDER,
    projects: content.projects.map((p, i) => ({ id: p.id, score: 1 - i * 0.01 })),
    hero: { headline: content.profile.headline, sub: content.profile.sub },
    theme: "default",
    scene: "network",
    density: "full",
  };
}

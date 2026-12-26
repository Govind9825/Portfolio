// Content schema. Components read these; agent-engine ranks them.

export type SectionId = "hero" | "about" | "projects" | "skills" | "experience" | "contact";

export type ProjectType = "ai-agent" | "ml" | "data-pipeline" | "fullstack" | "frontend" | "3d-design";

export type Focus = "frontend" | "ai-ml" | "3d-design" | "backend";

export type Link = { label: string; href: string };

export type Project = {
  id: string;
  title: string;
  /** One line, shown on every card. */
  summary: string;
  /** Longer copy, hidden in "brief" density. */
  detail: string;
  role: string;
  year: number;
  types: ProjectType[];
  stack: string[];
  /** 0–1 weight per focus. agent-engine multiplies these by goal weights. */
  focus: Partial<Record<Focus, number>>;
  /** Proof points, short. */
  highlights: string[];
  links: Link[];
  featured?: boolean;
  /** True until Govind fills in real details. */
  placeholder?: boolean;
};

export type SkillGroup = {
  id: string;
  label: string;
  focus: Focus;
  items: { name: string; level: 1 | 2 | 3 }[];
};

export type ExperienceItem = {
  id: string;
  kind: "work" | "education";
  title: string;
  org: string;
  place: string;
  start: string;
  end: string | null;
  points: string[];
};

export type Profile = {
  name: string;
  shortName: string;
  role: string;
  location: string;
  email: string;
  resume: string;
  photo: { src: string; alt: string };
  headline: string;
  sub: string;
  about: string[];
  socials: Link[];
};

export type Tone = "dark" | "light";
export type Link = { label: string; href: string };
export type OrgId = "calyb" | "wininfosoft" | "independent";
export type Org = { id: OrgId; name: string; /** From the company's own website. */ city?: string; logo?: { src: string; width: number; height: number }; href?: string };
export type Metric = { value: string; label: string };

export type Project = {
  id: string;
  title: string;
  org: OrgId;
  period: string;
  /** The outcome, as a headline. */
  headline: string;
  summary: string;
  metric: Metric;
  stack: string[];
  links: Link[];
  /** Picks the card artwork. */
  visual: "ontology" | "latency" | "fanout" | "graph" | "curve" | "rooms";
  caseStudy: {
    problem: string;
    /** Real sequence, in order. */
    architecture: { name: string; detail: string }[];
    tradeoffs: { choice: string; why: string; cost: string }[];
    impact: Metric[];
  };
};

export type Milestone = {
  id: string;
  kind: "work" | "research" | "education" | "competition";
  org?: OrgId;
  date: string;
  title: string;
  place: string;
  detail: string;
  points?: string[];
  link?: Link;
};

export type SkillGroup = { id: string; label: string; note: string; items: string[] };

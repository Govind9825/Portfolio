import type { ExperienceItem } from "./types";

// TODO(govind): exact title and start month at Calyb AI.
export const experience: ExperienceItem[] = [
  {
    id: "calyb",
    kind: "work",
    title: "Engineer",
    org: "Calyb AI",
    place: "Remote",
    start: "2025",
    end: null,
    points: [
      "Build the Scora assessment agent and its QTI 3.0 export.",
      "Run a data pipeline that collects competitor insurance documents.",
      "Set up a team knowledge base from project docs.",
    ],
  },
  {
    id: "iiitv",
    kind: "education",
    title: "B.Tech, Computer Science",
    org: "IIIT Vadodara, International Campus Diu",
    place: "Diu, India",
    start: "2023",
    end: "2027",
    points: ["Final year."],
  },
];

import type { Profile } from "./types";

// TODO(govind): confirm email + socials.
export const profile: Profile = {
  name: "Govind Bhatter",
  shortName: "GB",
  role: "Final-year B.Tech, building AI agents at Calyb AI",
  location: "Surat, India · remote",
  email: "hello@example.com",
  resume: "/GovindBhatter.pdf",
  photo: { src: "/portfolio-profile.jpg", alt: "Govind Bhatter" },
  headline: "I build AI agents that do real work.",
  sub: "Final-year B.Tech student, working remotely at Calyb AI on assessment agents, data pipelines and the tools around them.",
  about: [
    "I'm in my final year of a B.Tech in Computer Science at IIIT Vadodara, and I work remotely at Calyb AI.",
    "Most of my time goes into agents that produce things people use: exam items teachers can trust, data that analysts can query, and docs a team can actually search.",
    "I care about the boring parts too. Standards like QTI 3.0, clean exports, and interfaces that explain what the system is doing.",
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
  ],
};

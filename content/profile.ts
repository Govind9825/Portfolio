import type { Link, Org, OrgId } from "./types";

export const profile = {
  name: "Govind Bhatter",
  role: "AI and systems engineer",
  headline: "AI systems that are fast, and can show their work.",
  intro:
    "I build LLM agents, retrieval and the backends underneath them. Currently at Calyb AI, finishing computer science at IIIT Vadodara.",
  availability: "Open to roles in Hyderabad, Bengaluru, anywhere else in India or abroad, on-site or remote. Available immediately.",
  email: "govindbhatter@gmail.com",
  resume: "/GovindBhatter.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/Govind9825" },
    { label: "LinkedIn", href: "https://linkedin.com/in/govind-bhatter-969a81290" },
  ] satisfies Link[],
};

export const orgs: Record<OrgId, Org> = {
  calyb: { id: "calyb", name: "Calyb AI", city: "Bengaluru", logo: { src: "/logos/calyb.png", width: 122, height: 122 }, href: "https://www.calyb.ai" },
  wininfosoft: { id: "wininfosoft", name: "WinInfosoft", city: "Noida", logo: { src: "/logos/wininfosoft.png", width: 480, height: 160 }, href: "https://www.wininfosoft.com" },
  independent: { id: "independent", name: "Independent" },
};

export const nav = [
  { label: "Work", href: "#work" },
  { label: "Systems", href: "#systems" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

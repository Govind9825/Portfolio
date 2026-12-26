import { profile } from "./profile";

/** What the crew is doing while each section is on screen. `agent` is an id from content/agents. */
export const navStatus: Record<string, { agent: string; text: string }> = {
  hero: { agent: "claude", text: "Claude is sketching the hero" },
  systems: { agent: "codex", text: "Codex is taking its part" },
  work: { agent: "gemini", text: "Gemini is laying out work" },
  experience: { agent: "govind", text: "Govind is checking experience" },
  algorithms: { agent: "gemini", text: "Gemini is searching the grid" },
  skills: { agent: "codex", text: "Codex is sorting skills" },
  contact: { agent: "claude", text: "Claude is saying hello" },
};

export type Destination = { label: string; href?: string; copy?: string };
export const destinations: Destination[] = [
  { label: "Systems", href: "#systems" },
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Algorithms", href: "#algorithms" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
  { label: "Copy email", copy: profile.email },
  ...profile.socials,
];

export const paletteCopy = { open: "Go to a section", placeholder: "Where to?", copied: "Email copied", empty: "Nothing by that name" };

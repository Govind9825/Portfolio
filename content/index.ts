import { profile } from "./profile";
import { projects } from "./projects";
import { skills } from "./skills";
import { experience } from "./experience";

export const content = { profile, projects, skills, experience };
export type Content = typeof content;
export * from "./types";

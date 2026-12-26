import type { SkillGroup } from "./types";

// level: 1 = used it, 2 = comfortable, 3 = go-to
export const skills: SkillGroup[] = [
  {
    id: "ai",
    label: "AI and ML",
    focus: "ai-ml",
    items: [
      { name: "LLM agents", level: 3 },
      { name: "RAG", level: 3 },
      { name: "Python", level: 3 },
      { name: "pandas / NumPy", level: 3 },
      { name: "PyTorch", level: 2 },
      { name: "scikit-learn", level: 2 },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    focus: "frontend",
    items: [
      { name: "React", level: 3 },
      { name: "Next.js", level: 3 },
      { name: "TypeScript", level: 3 },
      { name: "Tailwind CSS", level: 3 },
      { name: "Framer Motion", level: 2 },
    ],
  },
  {
    id: "backend",
    label: "Backend and data",
    focus: "backend",
    items: [
      { name: "Node.js", level: 2 },
      { name: "FastAPI", level: 2 },
      { name: "WebSockets", level: 2 },
      { name: "SQL", level: 2 },
      { name: "QTI 3.0", level: 2 },
    ],
  },
  {
    id: "3d",
    label: "3D and design",
    focus: "3d-design",
    items: [
      { name: "three.js / R3F", level: 2 },
      { name: "GSAP", level: 2 },
      { name: "Figma", level: 2 },
    ],
  },
];

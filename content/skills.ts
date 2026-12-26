import type { SkillGroup } from "./types";

export const skillGroups: SkillGroup[] = [
  { id: "ai", label: "AI and LLM", note: "Agents, retrieval and the models behind them", items: ["LangChain", "LangGraph", "OpenAI API", "Anthropic API", "Gemini on Vertex AI", "Hugging Face", "PyTorch", "PyTorch Geometric", "scikit-learn", "NumPy", "Pandas"] },
  { id: "systems", label: "Distributed systems", note: "Where the data lives and how it ships", items: ["PostgreSQL", "pgvector", "FAISS", "MongoDB", "Redis", "Docker", "AWS", "GCP", "GitHub Actions"] },
  { id: "backend", label: "Backend", note: "Services other things depend on", items: ["Python", "C++", "SQL", "FastAPI", "Node.js", "Express.js", "Pydantic", "Socket.IO"] },
  { id: "frontend", label: "Frontend", note: "Enough to make the system usable", items: ["TypeScript", "JavaScript", "React", "Next.js"] },
];

export const hero = {
  first: "Govind",
  last: "Bhatter",
  portraitAlt:
    "Portrait of Govind Bhatter drawn entirely from text characters: short dark hair, a slight smile, a dark blazer over a white shirt and a rose pocket square.",
  statement: "I find the slow part and take it out. Then I make every answer trace back to its source.",
  rebuild: "Build it again",
  primary: { label: "See the work", href: "#work" },
  secondary: { label: "Get in touch", href: "#contact" },
};

/** The four agents that assemble the page. Order matches the shader's colour table. */
export const agents = [
  { id: "planner", name: "Planner", color: "#ff6b86" },
  { id: "retriever", name: "Retriever", color: "#ffb84d" },
  { id: "builder", name: "Builder", color: "#58ddb0" },
  { id: "validator", name: "Validator", color: "#6cc3ff" },
] as const;

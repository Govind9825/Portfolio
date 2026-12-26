/** Copy for the work section and its illustrations. Facts and numbers live in projects.ts. */
export const work = {
  heading: "Six systems, and how they work.",
  intro: "Open any of them for the architecture, the trade-offs and what changed.",
  open: "Read the case study",
  close: "Close case study",
  sheet: {
    problem: "The problem",
    architecture: "Architecture",
    tradeoffs: "Trade-offs",
    why: "What it buys",
    cost: "What it costs",
    stack: "Tech stack",
    impact: "Impact",
    links: "Links",
  },
};

/** Labels drawn inside the artwork. The ontology record is a made-up example and says so. */
export const workArt = {
  ontology: {
    document: "Product filing",
    record: "Typed record",
    quote: "Cover continues until the life assured reaches age 85.",
    note: "Example record, for illustration.",
    states: { offered: "Offered", silent: "Not stated", unread: "Not read" },
    rows: [
      { attribute: "Cover to age", value: "85", state: "offered" },
      { attribute: "Premium waiver", value: "Included", state: "offered" },
      { attribute: "Return of premium", value: "Filing is silent", state: "silent" },
      { attribute: "Exclusions", value: "Section not reached", state: "unread" },
    ] as { attribute: string; value: string; state: "offered" | "silent" | "unread" }[],
  },
  latency: { before: "Before", beforeValue: "8 to 14 s", after: "After", afterValue: "1.2 s", start: "0 s", end: "14 s", note: "Drawn to scale", playing: "Drawn to scale, in real time" },
  fanout: { plan: "Plan", edit: "Edit", validate: "Validate", retry: "Only failures go back" },
  graph: { question: "Question", claim: "Claim", method: "Method", result: "Result", dataset: "Dataset", paper: "Paper" },
  rooms: { host: "Host", guest: "Guest", event: "seek 24:10" },
  curve: { quotes: "Published quotes", fit: "Fitted price", estimate: "Estimate" },
};

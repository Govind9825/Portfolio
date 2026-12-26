// Copy for the Systems section and the text inside its films.
// Every number here also appears in content/projects.ts.

export const systems = {
  headline: "Watch the work move.",
  intro: "Small arrows carry the load in every film here. Each one is an agent with a single job, and every number comes from systems I built at calyb and wininfosoft.",
  crew: {
    title: "Crew film",
    description:
      "A 12-second looping film. The icons of Claude, Gemini and Codex, three tools Govind works with, split open and release streams of small pointers. A rose pointer, standing for Govind, leads, and the streams bend together to draw a browser window with a headline, a chart and a chat bubble. The window settles, then breaks back into pointers that fly home. Text reads: I direct. They build. I check every line.",
  },
  latency: {
    title: "Latency film",
    headline: "Most of the wait was routing, not thinking.",
    caption: "The call graph gave it away. I took out the redundant hops and third-party wrappers, scoped retrieval to each tenant, and streamed the answer.",
    description:
      "A system diagram. A request crosses two routers and two wrappers before it reaches the model, and the timer runs to 14 seconds. The extra hops drop out, the path straightens to client, orchestrator, tenant retrieval and model, and the answer streams back at 1.2 seconds.",
  },
  pipeline: {
    title: "Pipeline film",
    headline: "Every value keeps its source.",
    caption: "Five stages turn a filing into rows an analyst can compare. Pick a stage to jump to it.",
    description:
      "One continuous path through five stages. Documents arrive, split into sections, give up verbatim quotes, and become rows marked offered, not stated or not read. A query then goes straight to one row and shows the quote behind it.",
    stages: [
      { name: "Crawl", detail: "Documents download in parallel, with a browser agent for sites that need one." },
      { name: "Classify", detail: "Each one is split into 16 known section types before anything is extracted." },
      { name: "Extract", detail: "A schema of 200+ attributes gets filled, with a verbatim quote for every value." },
      { name: "Normalize", detail: "Values map onto 31 comparison dimensions. Silence is never reported as a no." },
      { name: "Serve", detail: "Indexed storage answers any attribute in a single lookup." },
    ],
  },
};

export const crewText = { direct: "I direct. They build.", check: "I check every line." };

export const reelText = {
  before: ["8 to 14", "seconds."],
  after: ["1.2", "seconds."],
  filings: ["Filings in."],
  facts: ["Facts out."],
  accuracy: { from: 94, to: 97, label: ["held-out accuracy on", "761 expert-verified facts"] },
  checked: ["Every question", "checked."],
  name: ["Govind", "Bhatter"],
  role: "AI and systems engineer",
};

export const latencyText = {
  before: "Before",
  after: "After",
  gain: "about 10× faster",
  from: 14,
  to: 1.2,
  client: "Client",
  router: "Router",
  wrapper: "Wrapper",
  orchestrator: "Orchestrator",
  retrieval: "Tenant retrieval",
  model: "Model",
};

export type FactState = "Offered" | "Not stated" | "Not read";
export const pipelineText: {
  stages: { name: string; detail: string }[];
  rows: { section: string; quote: string | null; cited: boolean; attribute: string; state: FactState }[];
} = {
  stages: [
    { name: "Crawl", detail: "Download in parallel." },
    { name: "Classify", detail: "16 known section types." },
    { name: "Extract", detail: "A verbatim quote for every value." },
    { name: "Normalize", detail: "31 comparison dimensions." },
    { name: "Serve", detail: "Any attribute in one lookup." },
  ],
  // Illustrative rows. No provider, product or figure is implied.
  rows: [
    { section: "Claims", quote: "“Online claims are accepted.”", cited: true, attribute: "Online claims", state: "Offered" },
    { section: "Renewal", quote: "“Renewal is guaranteed for life.”", cited: true, attribute: "Lifelong renewal", state: "Offered" },
    { section: "Contact", quote: "“Write to us with any question.”", cited: false, attribute: "Loan facility", state: "Not stated" },
    { section: "Annexure", quote: null, cited: false, attribute: "Worldwide cover", state: "Not read" },
  ],
};

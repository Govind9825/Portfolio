import type { Milestone } from "./types";

/** Newest first. */
export const milestones: Milestone[] = [
  {
    id: "calyb", kind: "work", org: "calyb", date: "Aug 2026 – Present",
    title: "Software Engineer Intern", place: "Calyb AI, remote",
    detail: "Generative AI and backend, across two products.",
    points: [
      "Agentic pipeline that replaces 15 to 30 minutes of manual research per product",
      "Extraction accuracy raised from 94% to 97% on 761 expert-verified facts",
      "Full-test generation time cut by about 70%",
    ],
  },
  {
    id: "wininfosoft", kind: "work", org: "wininfosoft", date: "Mar – Aug 2026",
    title: "Software Engineer Intern", place: "WinInfosoft Pvt. Ltd., remote",
    detail: "AI platform and backend for a multi-tenant workspace.",
    points: [
      "End-to-end latency cut from 8 to 14 seconds down to 1.2",
      "Tenant-isolated RAG and document generation for 20+ customers",
    ],
  },
  {
    id: "raist", kind: "research", date: "2026",
    title: "Reverse transfer learning for drug toxicity prediction", place: "Published at RAIST 2026",
    detail: "A GINEConv graph network trained on SIDER and transferred to Tox21. ROC-AUC rose from 0.71 to 0.81, and AUPR by 3.8×.",
    link: { label: "Read the paper", href: "https://www.atlantis-press.com/proceedings/raist-26/126025321" },
  },
  {
    id: "icvgip", kind: "research", date: "Dec 2025",
    title: "Explainable AI for detecting AI-generated images", place: "Accepted at ICVGIP 2025",
    detail: "ResNet50, VGG and EfficientNet pipelines reached 98.12% accuracy on deepfake benchmarks. Grad-CAM and LIME analysis drove gains of more than 3%.",
  },
  {
    id: "icpc", kind: "competition", date: "2025",
    title: "ICPC Asia West Regionalist", place: "All India rank 314, top 0.5%",
    detail: "Also LeetCode Knight, in the top 5%, and 3-star on CodeChef.",
  },
  {
    id: "iiitv", kind: "education", date: "2023 – 2027",
    title: "B.Tech, Computer Science and Engineering", place: "IIIT Vadodara",
    detail: "CPI 8.8 out of 10.",
  },
];

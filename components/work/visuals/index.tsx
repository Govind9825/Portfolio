import type { ComponentType } from "react";
import type { Project } from "@/content/types";
import { Curve } from "./Curve";
import { Fanout } from "./Fanout";
import { Graph } from "./Graph";
import { Latency } from "./Latency";
import { Ontology } from "./Ontology";
import type { VisualProps } from "./shared";

export const visuals: Record<Project["visual"], ComponentType<VisualProps>> = { ontology: Ontology, latency: Latency, fanout: Fanout, graph: Graph, curve: Curve };

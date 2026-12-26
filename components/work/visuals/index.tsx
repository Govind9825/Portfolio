import type { ComponentType } from "react";
import type { Project } from "@/content/types";
import { Curve } from "./Curve";
import { Fanout } from "./Fanout";
import { Graph, GraphCompact } from "./Graph";
import { Latency } from "./Latency";
import { Ontology, OntologyCompact } from "./Ontology";
import { Rooms } from "./Rooms";
import type { VisualProps } from "./shared";

export const visuals: Record<Project["visual"], ComponentType<VisualProps>> = { ontology: Ontology, latency: Latency, fanout: Fanout, graph: Graph, curve: Curve, rooms: Rooms };

/** Simplified artwork for cards on narrow screens. The case study always shows the full drawing. */
export const compactVisuals: Partial<typeof visuals> = { ontology: OntologyCompact, graph: GraphCompact };

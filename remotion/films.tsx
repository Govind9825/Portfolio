import type { ComponentType } from "react";
import { CREW_SECONDS, CrewFrame } from "./CrewFilm";
import type { FrameProps } from "./kit";
import { LATENCY_SECONDS, LatencyFrame } from "./LatencyFilm";
import { PIPELINE_SECONDS, PipelineFrame } from "./PipelineFilm";

export type FilmId = "crew" | "latency" | "pipeline";

/** `still` is the second shown when motion is reduced. */
export const films: Record<FilmId, { Frame: ComponentType<FrameProps>; seconds: number; still: number }> = {
  crew: { Frame: CrewFrame, seconds: CREW_SECONDS, still: 7 },
  latency: { Frame: LatencyFrame, seconds: LATENCY_SECONDS, still: 10.6 },
  pipeline: { Frame: PipelineFrame, seconds: PIPELINE_SECONDS, still: 10.4 },
};

export const WIDE = { W: 1920, H: 1080 };
export const TALL = { W: 1080, H: 1350 };

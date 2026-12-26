"use client";

import { useCallback, useState, type ReactNode } from "react";
import { systems } from "@/content/systems";
import { STAGE_SECONDS, STAGE_SETTLED } from "@/remotion/PipelineFilm";
import { Film } from "./Film";
import type { Seek } from "./FilmPlayer";

const { pipeline } = systems;
const COUNT = pipeline.stages.length;

/** The film and its captions share one clock: lines light up with the film, and pressing a line moves the film. */
export function PipelineChapter({ poster }: { poster: ReactNode }) {
  const [active, setActive] = useState(0);
  const [seek, setSeek] = useState<Seek>();
  // The camera is halfway between stages half a second before each boundary.
  const onSecond = useCallback((s: number) => setActive(Math.floor((s + 0.5) / STAGE_SECONDS) % COUNT), []);

  return (
    <div className="grid items-center gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:pl-[max(clamp(20px,4vw,48px),calc((100vw-1280px)/2+48px))]">
      <div className="wrap lg:mx-0 lg:max-w-none lg:px-0">
        <h3 data-build="heading" className="display-md">{pipeline.headline}</h3>
        <p data-build="row" className="lead mt-5 max-w-[38ch] text-dim">{pipeline.caption}</p>
      </div>
      <Film film="pipeline" title={pipeline.title} description={pipeline.description} poster={poster} seek={seek} onSecond={onSecond} className="w-full lg:row-span-2 lg:rounded-l-[28px] lg:shadow-[0_0_0_1px_var(--line)]" />
      <ol data-build="row" className="wrap min-h-[19.5rem] lg:mx-0 lg:max-w-none lg:self-start lg:px-0">
        {pipeline.stages.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              aria-current={i === active ? "step" : undefined}
              onClick={() => { setActive(i); setSeek((v) => ({ to: i * STAGE_SECONDS, settled: STAGE_SETTLED[i], n: (v?.n ?? 0) + 1 })); }}
              className={`group grid w-full py-2 text-left transition-colors duration-300 ${i === active ? "text-fg" : "text-dim hover:text-fg"}`}
            >
              <span className="flex min-h-7 items-center text-[1.1875rem] font-medium tracking-[-0.02em]">{s.name}</span>
              <span className={`grid transition-[grid-template-rows,opacity] duration-500 ease-apple ${i === active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <span className="max-w-[40ch] overflow-hidden text-dim">{s.detail}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

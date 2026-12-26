"use client";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { OrgLogo } from "@/components/ui/OrgLogo";
import { orgs } from "@/content/profile";
import type { Metric, Project, Tone } from "@/content/types";
import { work } from "@/content/work";
import { easeApple, spring } from "@/lib/motion";
import { visuals } from "./visuals";

export type OpenHandler = (project: Project, trigger: HTMLButtonElement) => void;
export const surfaceId = (project: Project) => `work-surface-${project.id}`;
/** Timed rather than sprung: the sheet text fades in once the surface has arrived, so it never spills outside. */
export const surfaceMove = { duration: 0.42, ease: easeApple };
export const toneOf = (project: Project): Tone => (project.visual === "graph" ? "dark" : "light");

export function Byline({ project, detail }: { project: Project; detail?: string }) {
  return (
    <div className="flex items-center gap-3">
      <OrgLogo org={project.org} size={40} />
      <div className="leading-tight">
        <div className="font-medium">{project.title}</div>
        <div className="mt-1 text-[0.9375rem] text-dim">{orgs[project.org].name}{detail && `, ${detail}`}</div>
      </div>
    </div>
  );
}

function BigMetric({ metric, className = "" }: { metric: Metric; className?: string }) {
  return (
    <div className={className}>
      <div className="text-[clamp(2.75rem,5vw,4.5rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums">{metric.value}</div>
      <div className="mt-2 max-w-[24ch] text-dim">{metric.label}</div>
    </div>
  );
}

/** Text parts each layout arranges for itself, so no two cards share a template. */
type Parts = { art: ReactNode; cue: ReactNode; project: Project };

function Lead({ project, art, cue }: Parts) {
  return (
    <div className="p-6 md:p-10 lg:p-14">
      <Byline project={project} />
      <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
        <div>
          <h3 className="max-w-[13ch] text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.045em]">{project.headline}</h3>
          <p className="lead mt-5 max-w-[38ch] text-dim">{project.summary}</p>
        </div>
        <BigMetric metric={project.metric} />
      </div>
      <div className="mt-10 md:mt-14">{art}</div>
      <div className="mt-8">{cue}</div>
    </div>
  );
}

function Wide({ project, art, cue }: Parts) {
  return (
    <div className="flex h-full flex-col p-6 md:p-10">
      <Byline project={project} />
      <h3 className="display-md mt-10 text-[clamp(2.25rem,4vw,3.5rem)]">{project.headline}</h3>
      <p className="mt-4 max-w-[46ch] text-[1.125rem] text-dim">{project.summary}</p>
      <div className="my-auto py-10">{art}</div>
      <div className="flex flex-wrap items-end justify-between gap-6"><BigMetric metric={project.metric} />{cue}</div>
    </div>
  );
}

function Tall({ project, art, cue }: Parts) {
  return (
    <div className="flex h-full flex-col p-6 md:p-10">
      <div className="mx-auto w-full max-w-[460px] pb-10">{art}</div>
      <div className="mt-auto"><Byline project={project} /></div>
      <h3 className="display-md mt-6">{project.headline}</h3>
      <p className="mt-3 max-w-[46ch] text-dim">{project.summary}</p>
      <p className="mt-5"><span className="text-[1.75rem] font-semibold tracking-[-0.03em]">{project.metric.value}</span> <span className="text-dim">{project.metric.label}</span></p>
      <div className="mt-6">{cue}</div>
    </div>
  );
}

function Panel({ project, art, cue }: Parts) {
  return (
    <div className="grid gap-12 p-6 md:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:p-14">
      <div className="lg:order-none">
        <Byline project={project} />
        <h3 className="display-md mt-10 text-[clamp(2.25rem,4vw,3.5rem)]">{project.headline}</h3>
        <p className="mt-5 max-w-[42ch] text-[1.125rem] text-dim">{project.summary}</p>
        <BigMetric metric={project.metric} className="mt-10" />
        <div className="mt-8 max-lg:hidden">{cue}</div>
      </div>
      <div className="mx-auto w-full max-w-[640px] max-md:max-w-[400px]">{art}</div>
    </div>
  );
}

function Row({ project, art, cue }: Parts) {
  return (
    <div className="grid gap-10 p-6 md:grid-cols-2 md:items-center md:p-10 lg:gap-16">
      <div>
        <Byline project={project} />
        <h3 className="mt-8 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight tracking-[-0.03em]">{project.headline}</h3>
        <p className="mt-3 max-w-[44ch] text-dim">{project.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          <p><span className="text-[1.75rem] font-semibold tracking-[-0.03em]">{project.metric.value}</span> <span className="text-dim">{project.metric.label}</span></p>
          {cue}
        </div>
      </div>
      <div>{art}</div>
    </div>
  );
}

const layouts = { ontology: Lead, latency: Wide, fanout: Tall, graph: Panel, curve: Row };

export function ProjectCard({ project, isOpen, onOpen, className = "" }: { project: Project; isOpen: boolean; onOpen: OpenHandler; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.45 });
  const [active, setActive] = useState(false);
  // Each run remounts the artwork, which replays its accents once.
  const [run, setRun] = useState(0);
  const replay = () => { if (!reduce) setRun((n) => n + 1); };
  const engage = () => { if (!active) { setActive(true); replay(); } };

  useEffect(() => { if (seen && !reduce) setRun((n) => n || 1); }, [seen, reduce]);

  const Visual = visuals[project.visual];
  const Layout = layouts[project.visual];
  const lifted = active && !reduce;

  const cue = (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(e) => onOpen(project, e.currentTarget)}
      onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) engage(); }}
      onBlur={() => setActive(false)}
      className="inline-flex min-h-11 items-center gap-2.5 font-medium text-accent outline-none after:absolute after:inset-0 after:z-10 after:rounded-[32px] focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
    >
      <span className="grid size-7 place-items-center rounded-full bg-accent text-accent-fg"><Plus size={17} strokeWidth={2.25} aria-hidden /></span>
      {work.open}<span className="sr-only">: {project.title}</span>
    </button>
  );
  const art = (
    <motion.div aria-hidden animate={{ scale: lifted ? 0.988 : 1, y: lifted ? -3 : 0 }} transition={spring}>
      <Visual key={run} play={run > 0} />
    </motion.div>
  );

  return (
    <motion.article
      ref={ref}
      data-tone={toneOf(project)}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") engage(); }}
      onPointerLeave={() => setActive(false)}
      animate={{ scale: lifted ? 1.01 : 1 }}
      whileTap={reduce ? undefined : { scale: 0.995 }}
      transition={spring}
      className={`relative text-fg ${className}`}
    >
      {/* layoutDependency: only opening and closing may move this, never a resize or reflow above it. */}
      <motion.div layoutDependency={isOpen} layoutId={reduce ? undefined : surfaceId(project)} transition={surfaceMove} className={`absolute inset-0 ${toneOf(project) === "dark" ? "bg-bg" : "bg-surface"}`} style={{ borderRadius: 32 }} />
      <motion.div animate={{ opacity: isOpen ? 0 : 1 }} transition={{ duration: 0.2, delay: isOpen ? 0 : 0.15 }} className="relative h-full">
        <Layout project={project} art={art} cue={cue} />
      </motion.div>
    </motion.article>
  );
}

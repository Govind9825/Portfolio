"use client";
import { motion, useInView, useReducedMotion, type MotionValue } from "framer-motion";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { OrgLogo } from "@/components/ui/OrgLogo";
import { orgs } from "@/content/profile";
import type { Project, Tone } from "@/content/types";
import { work } from "@/content/work";
import { easeApple, spring } from "@/lib/motion";
import { compactVisuals, visuals } from "./visuals";
import styles from "./work.module.css";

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

type Shape = { width: string; split: string; flip?: boolean; fill?: boolean; art?: string; headline: string };
const BIG = "text-[clamp(1.75rem,min(3.6vw,6.2svh),3.5rem)]";
const MID = "text-[clamp(1.75rem,min(3vw,4.9svh),2.75rem)]";
/** Widths follow importance, and the text changes side, so the row keeps a rhythm. */
const shapes: Record<Project["visual"], Shape> = {
  ontology: { width: "1120px", split: "lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]", art: "md:max-lg:[zoom:0.78] lg:max-[1439px]:[zoom:0.88]", headline: MID },
  latency: { width: "960px", split: "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]", headline: BIG },
  fanout: { width: "880px", split: "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]", flip: true, fill: true, headline: MID },
  graph: { width: "1120px", split: "lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]", fill: true, headline: BIG },
  curve: { width: "900px", split: "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]", headline: MID },
};
export const cardWidth = (project: Project) => shapes[project.visual].width;

function Metric({ project }: { project: Project }) {
  return (
    <div>
      <div className="text-[clamp(1.75rem,min(4.4vw,7.4svh),4rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums">{project.metric.value}</div>
      <div className="mt-1 max-w-[28ch] text-[0.9375rem] leading-snug text-dim md:mt-2">{project.metric.label}</div>
    </div>
  );
}

/** Each project sits on its own bright paper. Dark text on all of them stays well above 4.5:1. */
const PAPER: Record<string, string | undefined> = {
  "competitive-intelligence": "#ffe08a",
  "ai-workspace": "#ffc9d6",
  "assessment-agent": "#b9f2d6",
  "pricing-models": "#c5defc",
};

export function ProjectCard({ project, isOpen, onOpen, drift }: { project: Project; isOpen: boolean; onOpen: OpenHandler; drift: MotionValue<number> }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.45 });
  const [active, setActive] = useState(false);
  const [pressed, setPressed] = useState(false);
  // Each run remounts the artwork, which replays its accents once.
  const [run, setRun] = useState(0);
  const replay = () => { if (!reduce) setRun((n) => n + 1); };
  const engage = () => { if (!active) { setActive(true); replay(); } };

  useEffect(() => { if (seen && !reduce) setRun((n) => n || 1); }, [seen, reduce]);

  const Visual = visuals[project.visual];
  const Compact = compactVisuals[project.visual];
  const shape = shapes[project.visual];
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
  const drawing = `h-full ${shape.fill ? styles.fill : "flex flex-col justify-center *:w-full"}`;

  return (
    <motion.div
      ref={ref}
      data-tone={toneOf(project)}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") engage(); }}
      onPointerLeave={() => { setActive(false); setPressed(false); }}
      // Not whileTap: framer gives a tappable element tabindex="0", a second tab stop beside the real button.
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      animate={{ scale: reduce ? 1 : pressed ? 0.995 : lifted ? 1.01 : 1 }}
      transition={spring}
      className="relative h-full text-fg"
    >
      {/* layoutDependency: only opening and closing may move this, never a resize or reflow above it. */}
      <motion.div layoutDependency={isOpen} layoutId={reduce ? undefined : surfaceId(project)} transition={surfaceMove} className={`absolute inset-0 ${toneOf(project) === "dark" ? "bg-bg" : "bg-surface"}`} style={{ borderRadius: 32, background: PAPER[project.id] }} />
      <motion.div animate={{ opacity: isOpen ? 0 : 1 }} transition={{ duration: 0.2, delay: isOpen ? 0 : 0.15 }} className="relative h-full">
        <div className={`flex h-full flex-col gap-5 p-5 md:gap-7 md:p-9 lg:grid lg:gap-12 lg:p-8 min-[1440px]:p-10 ${shape.split}`}>
          <div className={`flex flex-col ${shape.flip ? "lg:order-2" : ""}`}>
            <Byline project={project} />
            <h3 className={`mt-5 leading-[1.04] tracking-[-0.04em] md:mt-7 lg:mt-auto ${shape.headline}`}>{project.headline}</h3>
            <p className="mt-3 max-w-[44ch] text-[0.9375rem] leading-normal text-dim md:text-[1.0625rem]">{project.summary}</p>
            <div className="mt-auto max-lg:hidden"><Metric project={project} /><div className="mt-2 min-[1440px]:mt-4">{cue}</div></div>
          </div>
          {/* Drifts against the track, so the drawing sits a little deeper than its card. */}
          <motion.div aria-hidden style={{ x: drift }} className={`min-w-0 flex-1 lg:h-full ${styles.art}`}>
            <motion.div animate={{ scale: lifted ? 0.988 : 1, y: lifted ? -3 : 0 }} transition={spring} className="h-full">
              <div className={`${drawing} ${Compact ? "max-md:hidden" : ""} ${shape.art ?? ""}`}><Visual key={run} play={run > 0} /></div>
              {Compact && <div className={`${drawing} md:hidden`}><Compact key={run} play={run > 0} /></div>}
            </motion.div>
          </motion.div>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 lg:hidden"><Metric project={project} />{cue}</div>
        </div>
      </motion.div>
    </motion.div>
  );
}

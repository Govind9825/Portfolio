"use client";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useLenisLock } from "@/components/providers/SmoothScroll";
import { Section } from "@/components/ui/Section";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { work } from "@/content/work";
import { scrollSpring } from "@/lib/motion";
import { CaseStudy } from "./CaseStudy";
import { cardWidth, ProjectCard, type OpenHandler } from "./ProjectCard";
import { Pointer, role } from "./visuals/shared";
import styles from "./work.module.css";

/** Must match the media query in work.module.css. */
const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";
const crew = [role.planner, role.retriever, role.builder, role.validator, role.planner];

/** Where an element of the track sits on screen: 0 as it enters at the right edge, 1 as it leaves at the left. */
function useCrossing(ref: RefObject<HTMLElement | null>, x: MotionValue<number>) {
  return useTransform(x, (v) => {
    const el = ref.current;
    if (!el) return 0;
    return (innerWidth - (el.offsetLeft + v)) / (innerWidth + el.offsetWidth);
  });
}

/** The workflow edge into the next panel. A cursor draws it, as if pulling the track along. */
function Edge({ x, color }: { x: MotionValue<number>; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const crossing = useCrossing(ref, x);
  const drawn = useTransform(crossing, [0.12, 0.55], [0, 1]);
  const head = useTransform(drawn, (p) => `${(p - 1) * 100}%`);
  return (
    <div ref={ref} aria-hidden className={styles.edge}>
      <span className="absolute inset-x-2 top-1/2 h-px bg-dim/40" />
      <div className="absolute inset-x-2 top-0 h-full">
        <motion.span className="absolute inset-x-0 top-[11px] h-0.5 origin-left" style={{ scaleX: drawn, background: color }} />
        <motion.div className="absolute inset-0" style={{ x: head }}>
          <svg viewBox="0 0 22 28" width="22" height="28" className="absolute -right-[18px] top-[10px] z-10 overflow-visible"><Pointer x={2} y={2} color={color} /></svg>
        </motion.div>
      </div>
      <span className="absolute left-1 top-1/2 size-2.5 -translate-y-1/2 rounded-full" style={{ background: color }} />
      <span className="absolute right-1 top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 bg-bg" style={{ borderColor: color }} />
    </div>
  );
}

function Panel({ project, x, isOpen, onOpen, onReach }: { project: Project; x: MotionValue<number>; isOpen: boolean; onOpen: OpenHandler; onReach: (panel: HTMLElement) => void }) {
  const ref = useRef<HTMLElement>(null);
  const drift = useTransform(useCrossing(ref, x), [0, 1], [-18, 18]);
  return (
    <article
      ref={ref}
      data-build="card"
      className={styles.panel}
      style={{ "--w": cardWidth(project) } as CSSProperties}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) onReach(e.currentTarget); }}
    >
      <ProjectCard project={project} isOpen={isOpen} onOpen={onOpen} drift={drift} />
    </article>
  );
}

export function Work() {
  const [open, setOpen] = useState<Project | null>(null);
  // Set on first open, so the portal is only ever rendered in the browser.
  const [host, setHost] = useState<HTMLElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  useLenisLock(open !== null);

  const wrapper = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const travel = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: wrapper, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, scrollSpring);
  const x = useTransform(() => -progress.get() * travel.get());

  // One pixel of page scroll is one pixel of track.
  useEffect(() => {
    const [w, s, t] = [wrapper.current!, stage.current!, track.current!];
    const query = matchMedia(PINNED);
    const measure = () => {
      const distance = query.matches ? Math.max(0, t.offsetWidth - s.clientWidth) : 0;
      travel.set(distance);
      if (query.matches) w.style.setProperty("--run", `${s.offsetHeight + distance}px`);
      else w.style.removeProperty("--run");
    };
    const observer = new ResizeObserver(measure);
    observer.observe(s);
    observer.observe(t);
    query.addEventListener("change", measure);
    return () => { observer.disconnect(); query.removeEventListener("change", measure); };
  }, [travel]);

  /** The browser cannot scroll a transformed track, so keyboard focus moves the page instead. */
  const onReach = useCallback((panel: HTMLElement) => {
    const distance = travel.get();
    const box = panel.getBoundingClientRect();
    if (!distance || (box.left >= 0 && box.right <= innerWidth)) return;
    const centred = panel.offsetLeft - (innerWidth - panel.offsetWidth) / 2;
    const top = wrapper.current!.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + Math.min(distance, Math.max(0, centred)), behavior: "instant" });
  }, [travel]);

  const onOpen: OpenHandler = useCallback((project, el) => {
    trigger.current = el;
    setHost(document.body);
    setOpen(project);
  }, []);
  const onClose = useCallback(() => setOpen(null), []);

  return (
    <Section id="work" tone="light" label="Work">
      <div ref={wrapper} className={`relative ${styles.wrapper}`}>
        <div ref={stage} className={styles.stage}>
          <motion.div ref={track} style={{ x }} className={`relative ${styles.track}`}>
            <div className={styles.intro}>
              <h2 data-build="heading" className="display-lg max-w-[12ch]">{work.heading}</h2>
              <p className="lead mt-6 max-w-[32ch] text-dim">{work.intro}</p>
            </div>
            {projects.map((p, i) => (
              <div key={p.id} className="contents">
                <Edge x={x} color={crew[i % crew.length]} />
                <Panel project={p} x={x} isOpen={open?.id === p.id} onOpen={onOpen} onReach={onReach} />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
      {host && createPortal(
        <AnimatePresence onExitComplete={() => trigger.current?.focus({ preventScroll: true })}>
          {open && <CaseStudy key={open.id} project={open} onClose={onClose} />}
        </AnimatePresence>,
        host,
      )}
    </Section>
  );
}

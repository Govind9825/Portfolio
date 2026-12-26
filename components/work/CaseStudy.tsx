"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import type { Project } from "@/content/types";
import { work } from "@/content/work";
import { Byline, surfaceId, surfaceMove, toneOf } from "./ProjectCard";
import { visuals } from "./visuals";
import styles from "./work.module.css";

const t = work.sheet;

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-16 md:mt-24">
      <h3 className="text-[clamp(1.5rem,2.4vw,2rem)] leading-tight tracking-[-0.03em]">{title}</h3>
      {children}
    </section>
  );
}

/** Horizontal from lg, vertical below. The rail is drawn per step so it always reaches the next node. */
function Flow({ steps }: { steps: Project["caseStudy"]["architecture"] }) {
  return (
    <ol className="mt-8 grid lg:auto-cols-fr lg:grid-flow-col lg:gap-6">
      {steps.map((s, i) => (
        <li key={s.name} className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-x-4 pb-8 last:pb-0 lg:block lg:pb-0">
          {i < steps.length - 1 && <span aria-hidden className="absolute bottom-1 left-5 top-11 w-px bg-dim/60 lg:bottom-auto lg:left-12 lg:right-[-16px] lg:top-5 lg:h-px lg:w-auto" />}
          <span aria-hidden className={`grid size-10 place-items-center rounded-full border text-[0.9375rem] font-medium tabular-nums ${i === steps.length - 1 ? "border-accent bg-accent text-accent-fg" : "border-dim/60"}`}>{i + 1}</span>
          <div className="pt-1.5 lg:pt-5">
            <h4 className="text-[1.125rem] font-semibold leading-snug">{s.name}</h4>
            <p className="mt-1.5 max-w-[52ch] text-[1rem] leading-normal text-dim">{s.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Side({ icon, label, children, accent }: { icon: ReactNode; label: string; children: ReactNode; accent?: boolean }) {
  return (
    <div>
      <dt className={`flex items-center gap-2 text-[0.9375rem] font-medium ${accent ? "text-accent" : "text-dim"}`}>{icon}{label}</dt>
      <dd className="mt-1.5 max-w-[42ch] text-[1.0625rem]">{children}</dd>
    </div>
  );
}

export function CaseStudy({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const { caseStudy: c } = project;
  const Visual = visuals[project.visual];
  const tone = toneOf(project);
  const headingId = `case-${project.id}`;

  // Native modal dialog: focus containment, inert page and Escape come from the browser.
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    close.current?.focus({ preventScroll: true });
    return () => el?.close();
  }, []);

  const fade = { duration: reduce ? 0.15 : 0.28 };
  return (
    <motion.dialog
      ref={dialog}
      layoutRoot
      data-tone={tone}
      aria-modal="true"
      aria-labelledby={headingId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      exit={{ opacity: reduce ? 0 : 1 }}
      transition={{ duration: reduce ? 0.15 : 0.4 }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-fg backdrop:bg-transparent"
    >
      <motion.div aria-hidden onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="absolute inset-0 bg-black/60" />
      <div className="absolute inset-x-0 bottom-0 top-3 mx-auto md:inset-y-6 md:w-[min(1040px,calc(100%-64px))]">
        <motion.div
          layoutId={reduce ? undefined : surfaceId(project)}
          transition={reduce ? { duration: 0.15 } : surfaceMove}
          {...(reduce && { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } })}
          className={`absolute inset-0 max-md:bottom-[-32px] ${tone === "dark" ? "bg-bg" : "bg-surface"}`}
          style={{ borderRadius: 32 }}
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { ...fade, delay: reduce ? 0 : 0.34 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="absolute inset-0"
        >
          <div data-lenis-prevent tabIndex={-1} className={`${styles.scroller} h-full outline-none overflow-y-auto overscroll-contain rounded-t-[32px] px-5 pb-16 pt-6 md:rounded-[32px] md:px-14 md:pb-20 md:pt-12`}>
            {/* Inside the scroller, so arrow and page keys pressed on the focused button scroll the sheet, not the page. */}
            <div className="sticky -top-2 z-10 -mr-1 -mt-2 mb-2 flex h-0 justify-end md:-top-6 md:-mr-8 md:-mt-6 md:mb-6">
              <button ref={close} type="button" onClick={onClose} aria-label={work.close} className="glass grid size-12 shrink-0 place-items-center rounded-full">
                <X size={20} aria-hidden />
              </button>
            </div>
            <div className="pr-16"><Byline project={project} detail={project.period} /></div>
            <h2 id={headingId} className="mt-10 max-w-[16ch] text-[clamp(2.25rem,5.4vw,4.25rem)] leading-[1.02] tracking-[-0.045em]">{project.headline}</h2>
            <div aria-hidden className={`mt-10 md:mt-14 ${project.visual === "ontology" || project.visual === "latency" ? "" : "mx-auto max-w-[600px]"}`}><Visual play={!reduce} /></div>

            <Block title={t.problem}><p className="lead mt-4 max-w-[52ch]">{c.problem}</p></Block>
            <Block title={t.architecture}><Flow steps={c.architecture} /></Block>
            <Block title={t.tradeoffs}>
              <ul className="mt-6">
                {c.tradeoffs.map((r) => (
                  <li key={r.choice} className="grid gap-x-10 gap-y-5 border-t border-line py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
                    <h4 className="text-[1.125rem] font-semibold leading-snug">{r.choice}</h4>
                    <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
                      <Side label={t.why} icon={<Plus size={16} aria-hidden />}>{r.why}</Side>
                      <Side label={t.cost} icon={<Minus size={16} aria-hidden />} accent>{r.cost}</Side>
                    </dl>
                  </li>
                ))}
              </ul>
            </Block>
            <Block title={t.impact}>
              <dl className="mt-8 flex flex-wrap gap-x-14 gap-y-8">
                {c.impact.map((m) => (
                  <div key={m.label} className="flex flex-col-reverse justify-end">
                    <dt className="mt-2 max-w-[22ch] text-dim">{m.label}</dt>
                    <dd className="text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-none tracking-[-0.045em]">{m.value}</dd>
                  </div>
                ))}
              </dl>
            </Block>
            <Block title={t.stack}><p className="lead mt-4 max-w-[52ch]">{project.stack.join(", ")}</p></Block>
            {project.links.length > 0 && (
              <Block title={t.links}>
                <div className="mt-5 flex flex-wrap gap-3">{project.links.map((l) => <ButtonLink key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label}</ButtonLink>)}</div>
              </Block>
            )}
          </div>
        </motion.div>
      </div>
    </motion.dialog>
  );
}

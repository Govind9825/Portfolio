"use client";
import { AnimatePresence } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenisLock } from "@/components/providers/SmoothScroll";
import { Section } from "@/components/ui/Section";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { work } from "@/content/work";
import { CaseStudy } from "./CaseStudy";
import { ProjectCard, type OpenHandler } from "./ProjectCard";

/** Size follows importance: a full-width lead, an uneven pair, a dark panel, a slim row. */
const span: Record<Project["visual"], string> = {
  ontology: "lg:col-span-12",
  latency: "lg:col-span-7",
  fanout: "lg:col-span-5",
  graph: "lg:col-span-12",
  curve: "lg:col-span-12",
};

export function Work() {
  const [open, setOpen] = useState<Project | null>(null);
  // Set on first open, so the portal is only ever rendered in the browser.
  const [host, setHost] = useState<HTMLElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  useLenisLock(open !== null);

  const onOpen: OpenHandler = useCallback((project, el) => {
    trigger.current = el;
    setHost(document.body);
    setOpen(project);
  }, []);
  const onClose = useCallback(() => setOpen(null), []);

  return (
    <Section id="work" tone="light" label="Work" className="section">
      <div className="wrap">
        <h2 className="display-lg max-w-[12ch]">{work.heading}</h2>
        <p className="lead mt-6 max-w-[40ch] text-dim">{work.intro}</p>
        <div className="mt-14 grid gap-5 md:mt-20 md:gap-6 lg:grid-cols-12">
          {projects.map((p) => <ProjectCard key={p.id} project={p} isOpen={open?.id === p.id} onOpen={onOpen} className={span[p.visual]} />)}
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

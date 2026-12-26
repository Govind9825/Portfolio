"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { hero } from "@/content/hero";
import { profile } from "@/content/profile";
import { AgentCursors } from "./AgentCursors";
import { Portrait } from "./Portrait";
import "./hero.css";

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [built, setBuilt] = useState(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const nameX = useTransform(scrollYProgress, [0, 0.42], ["0vw", "-9vw"]);
  const nameXr = useTransform(scrollYProgress, [0, 0.42], ["0vw", "9vw"]);
  const nameOpacity = useTransform(scrollYProgress, [0.14, 0.4], [1, 0]);
  const copyOpacity = useTransform(scrollYProgress, [0.02, 0.18], [1, 0]);
  const cursorOpacity = useTransform(scrollYProgress, [0.3, 0.46], [1, 0]);
  const copyEvents = useTransform(scrollYProgress, (v) => (v > 0.14 ? "none" : "auto"));

  return (
    <section ref={section} id="hero" data-tone="dark" aria-label="Introduction" className="hero bg-bg text-fg">
      <div ref={stage} className="hero-stage">
        <h1 className="hero-name">
          <motion.span style={{ x: nameX, opacity: nameOpacity }} className="hero-first">
            <span data-place="first" className="inline-block">{hero.first}</span>
          </motion.span>{" "}
          <motion.span style={{ x: nameXr, opacity: nameOpacity }} className="hero-last">
            <span data-place="last" className="inline-block">{hero.last}</span>
          </motion.span>
        </h1>

        <Portrait progress={scrollYProgress} run={run} onBuilt={() => setBuilt(true)} />

        <motion.div aria-hidden="true" className="hero-scrim" style={{ opacity: copyOpacity }} />
        <motion.div className="hero-copy" style={{ opacity: copyOpacity, pointerEvents: copyEvents }}>
          <p data-place="headline" className="display-md lg:max-w-[9.5em]">{profile.headline}</p>
          <div className="lg:max-w-[21rem]">
            <p className="text-fg/85 max-lg:text-[1rem]">{profile.intro}</p>
            <div data-place="actions" className="mt-5 inline-flex flex-wrap items-center gap-2.5">
              <ButtonLink href={hero.primary.href}>{hero.primary.label}</ButtonLink>
              <ButtonLink href={hero.secondary.href} variant="glass">{hero.secondary.label}</ButtonLink>
            </div>
          </div>
        </motion.div>

        <motion.div className="hero-rebuild" style={{ opacity: copyOpacity, pointerEvents: copyEvents }}>
          <Button
            variant="glass" disabled={!built} aria-label={hero.rebuild} title={hero.rebuild}
            className="size-11 px-0! disabled:opacity-0" onClick={() => { setBuilt(false); setRun((r) => r + 1); }}
          >
            <RotateCcw size={18} aria-hidden="true" />
          </Button>
        </motion.div>

        <motion.div className="absolute inset-0 z-30 pointer-events-none" style={{ opacity: cursorOpacity }}>
          <AgentCursors stage={stage} run={run} />
        </motion.div>
        <Statement progress={scrollYProgress} />
      </div>
    </section>
  );
}

function Statement({ progress }: { progress: MotionValue<number> }) {
  const words = hero.statement.split(" ");
  return (
    <p className="hero-statement display-lg">
      {words.map((w, i) => <Word key={i} progress={progress} at={0.5 + (i / words.length) * 0.36}>{w}</Word>)}
    </p>
  );
}

function Word({ progress, at, children }: { progress: MotionValue<number>; at: number; children: string }) {
  const opacity = useTransform(progress, [at, at + 0.05], [0, 1]);
  const y = useTransform(progress, [at, at + 0.07], ["0.35em", "0em"]);
  return <><motion.span className="hero-word" style={{ opacity, y }}>{children}</motion.span>{" "}</>;
}

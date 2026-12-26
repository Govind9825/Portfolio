"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Signature } from "@/components/ui/Signature";
import { hero } from "@/content/hero";
import { profile } from "@/content/profile";
import { AgentCursors } from "./AgentCursors";
import { Portrait } from "./Portrait";
import type { Swarm } from "./swarm";
import "./hero.css";

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const swarm = useRef<Swarm | null>(null);
  const [run, setRun] = useState(0);
  const [built, setBuilt] = useState(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const nameX = useTransform(scrollYProgress, [0, 0.36], ["0vw", "-22vw"]);
  const nameXr = useTransform(scrollYProgress, [0, 0.36], ["0vw", "22vw"]);
  const nameOpacity = useTransform(scrollYProgress, [0.1, 0.3], [1, 0]);
  const copyOpacity = useTransform(scrollYProgress, [0.02, 0.18], [1, 0]);
  const cursorOpacity = useTransform(scrollYProgress, [0.14, 0.3], [1, 0]);
  const copyEvents = useTransform(scrollYProgress, (v) => (v > 0.14 ? "none" : "auto"));

  return (
    <section ref={section} id="hero" data-tone="dark" aria-label="Introduction" className="hero bg-bg text-fg">
      <div ref={stage} className="hero-stage">
        <h1 className="hero-name" aria-label={profile.name}>
          <motion.span style={{ x: nameX, opacity: nameOpacity }} className="hero-first">
            <span data-place="first" className="inline-block"><Letters text={hero.first} /></span>
          </motion.span>{" "}
          <motion.span style={{ x: nameXr, opacity: nameOpacity }} className="hero-last">
            <span data-place="last" className="inline-block"><Letters text={hero.last} /></span>
          </motion.span>
        </h1>

        <Portrait progress={scrollYProgress} run={run} onBuilt={() => setBuilt(true)} swarm={swarm} />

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
          <AgentCursors stage={stage} run={run} swarm={swarm} />
        </motion.div>
        <Statement progress={scrollYProgress} />
      </div>
    </section>
  );
}

/** One span per letter so each cursor has something to carry. */
function Letters({ text }: { text: string }) {
  return [...text].map((c, i) => <span key={i} data-letter aria-hidden="true" className="hero-letter">{c}</span>);
}

function Statement({ progress }: { progress: MotionValue<number> }) {
  const [signed, setSigned] = useState(false);
  useMotionValueEvent(progress, "change", (v) => {
    // Signs once the last word has settled. The gap between the two marks stops it flickering on small scrolls.
    if (v > 0.93) setSigned(true);
    else if (v < 0.78) setSigned(false);
  });
  const words = hero.statement.split(" ");
  return (
    <div className="hero-statement">
    <p className="display-lg">
      {words.map((w, i) => <Word key={i} progress={progress} at={0.5 + (i / words.length) * 0.36}>{w}</Word>)}
    </p>
      <div className="hero-sign">{signed && <Signature className="h-full w-auto" />}</div>
    </div>
  );
}

function Word({ progress, at, children }: { progress: MotionValue<number>; at: number; children: string }) {
  const opacity = useTransform(progress, [at, at + 0.05], [0, 1]);
  const y = useTransform(progress, [at, at + 0.07], ["0.35em", "0em"]);
  return <><motion.span className="hero-word" style={{ opacity, y }}>{children}</motion.span>{" "}</>;
}

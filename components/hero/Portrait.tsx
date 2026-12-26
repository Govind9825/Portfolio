"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, type MotionValue } from "framer-motion";
import { hero } from "@/content/hero";
import type { Swarm } from "./swarm";

type Props = { progress: MotionValue<number>; run: number; onBuilt: () => void };
const span = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/** The 3D character. The still is what shows without WebGL. */
export function Portrait({ progress, run, onBuilt }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const swarm = useRef<Swarm | null>(null);
  const done = useRef(onBuilt);
  useEffect(() => { done.current = onBuilt; });
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"loading" | "live" | "still">("loading");

  // One full turn, then the figure streams off to the right.
  const sync = (v: number) => swarm.current?.setScroll(span(v, 0, 0.46), span(v, 0.3, 0.76));
  useMotionValueEvent(progress, "change", sync);

  useEffect(() => {
    let dead = false;
    let io: IntersectionObserver | undefined;
    const el = canvas.current!;
    import("./swarm")
      .then((m) => m.createSwarm(el, frame.current!, () => done.current(), !!reduced))
      .then((s) => {
        if (dead) return s.dispose();
        swarm.current = s;
        sync(progress.get());
        io = new IntersectionObserver(([e]) => s.setActive(e.isIntersecting));
        io.observe(el);
        setMode("live");
      })
      .catch(() => { if (!dead) setMode("still"); });
    return () => { dead = true; io?.disconnect(); swarm.current?.dispose(); swarm.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => { if (run > 0) swarm.current?.rebuild(); }, [run]);

  return (
    <>
      <div ref={frame} className="hero-bust">
        <Image
          src="/portrait/avatar.webp" alt={hero.portraitAlt} width={1000} height={1000} priority unoptimized
          className="h-full w-full transition-opacity duration-700"
          style={{ opacity: mode === "still" ? 1 : 0 }}
        />
      </div>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full" />
    </>
  );
}

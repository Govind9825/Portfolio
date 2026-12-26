"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, type MotionValue } from "framer-motion";
import { hero } from "@/content/hero";
import type { Swarm } from "./swarm";

type Props = { progress: MotionValue<number>; run: number; onBuilt: () => void };
const span = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/** The still is server-rendered. WebGL draws over it, and it comes back if WebGL can't start. */
export function Portrait({ progress, run, onBuilt }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const swarm = useRef<Swarm | null>(null);
  const done = useRef(onBuilt);
  useEffect(() => { done.current = onBuilt; });
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"loading" | "live" | "still">("loading");

  const sync = (v: number) => swarm.current?.setScroll(span(v, 0, 0.4), span(v, 0.16, 0.72));
  useMotionValueEvent(progress, "change", sync);

  useEffect(() => {
    if (reduced) { setMode("still"); return; }
    let dead = false;
    let io: IntersectionObserver | undefined;
    const el = canvas.current!;
    import("./swarm")
      .then((m) => m.createSwarm(el, frame.current!, () => done.current()))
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
          src="/portrait/portrait.webp" alt={hero.portraitAlt} width={1024} height={1107} priority unoptimized
          className="h-full w-full transition-opacity duration-700"
          style={{ opacity: mode === "still" ? 1 : mode === "loading" ? 0.2 : 0 }}
        />
      </div>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full motion-reduce:hidden" />
    </>
  );
}

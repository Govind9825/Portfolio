"use client";

import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { scrollSpring } from "@/lib/motion";
import { REDUCED, useMedia } from "./useMedia";

/** Holds the showreel in place while scrolling opens it from an inset frame to the full width of the screen. */
export function ReelStage({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useMedia(REDUCED);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 0.9", "end end"] });
  const p = useSpring(scrollYProgress, scrollSpring);
  const scale = useTransform(p, [0, 0.75], [0.74, 1]);
  const radius = useTransform(p, [0, 0.6, 0.75], [44, 36, 0]);
  const edge = useTransform(p, [0.45, 0.75], [0.2, 0]);
  const boxShadow = useMotionTemplate`inset 0 0 0 1.5px rgb(255 255 255 / ${edge})`;

  return (
    <div ref={track} className="relative h-[150svh] motion-reduce:h-auto md:h-[190svh]">
      <div className="sticky top-0 grid h-svh place-items-center overflow-hidden motion-reduce:static motion-reduce:h-auto">
        {/* Never taller than the screen; the black ground hides the difference on very wide displays. */}
        <motion.div
          className="relative w-full max-w-[calc(100svh*0.8)] overflow-hidden md:max-w-[calc(100svh*16/9)]"
          style={reduced ? { scale: 1, borderRadius: 0 } : { scale, borderRadius: radius }}
        >
          {children}
          <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={reduced ? { boxShadow: "none" } : { boxShadow, borderRadius: radius }} />
        </motion.div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { agents } from "@/content/hero";
import { easeApple } from "@/lib/motion";

/** Which element each agent places, when, and where it rests afterwards (share of the stage). */
const plan = [
  { target: "first", at: 0.35, from: [-0.1, 0.2], rest: [0.3, 0.2], restSmall: [0.1, 0.36] },
  { target: "last", at: 0.7, from: [1.1, 0.1], rest: [0.62, 0.155], restSmall: [0.72, 0.34] },
  { target: "actions", at: 1.9, from: [1.1, 0.9], rest: [0.755, 0.56], restSmall: [0.7, 0.515] },
  { target: "headline", at: 1.4, from: [-0.1, 0.95], rest: [0.235, 0.66], restSmall: [0.06, 0.58] },
] as const;

export function AgentCursors({ stage, run }: { stage: React.RefObject<HTMLDivElement | null>; run: number }) {
  const layer = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = layer.current, host = stage.current;
    if (!root || !host || reduced) return;
    const controls: { stop: () => void }[] = [];
    let dead = false;
    const box = host.getBoundingClientRect();
    const small = box.width < 1024;

    plan.forEach(async (p, i) => {
      const cursor = root.querySelector<HTMLElement>(`[data-cursor="${i}"]`)!;
      const outline = root.querySelector<HTMLElement>(`[data-outline="${i}"]`)!;
      const el = host.querySelector<HTMLElement>(`[data-place="${p.target}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const b = { x: r.left - box.left - 8, y: r.top - box.top - 6, w: r.width + 16, h: r.height + 12 };
      Object.assign(outline.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
      const play = (c: ReturnType<typeof animate>) => { controls.push(c); return c; };
      const rest = small ? p.restSmall : p.rest;

      cursor.style.opacity = "1";
      await play(animate(cursor, { x: [p.from[0] * box.width, b.x - 4], y: [p.from[1] * box.height, b.y - 4] }, { duration: 0.8, delay: p.at, ease: easeApple }));
      if (dead) return;
      // Drag out the frame, nudge the element into line, let go.
      play(animate(outline, { opacity: [0, 1], clipPath: ["inset(-5px 100% 100% -5px)", "inset(-5px -5px -5px -5px)"] }, { duration: 0.55, ease: easeApple }));
      play(animate(el, { y: [0, -9, 0] }, { duration: 0.75, ease: easeApple }));
      await play(animate(cursor, { x: b.x + b.w, y: b.y + b.h }, { duration: 0.55, ease: easeApple }));
      if (dead) return;
      play(animate(outline, { opacity: 0 }, { duration: 0.35, delay: 0.45 }));
      await play(animate(cursor, { x: rest[0] * box.width, y: rest[1] * box.height }, { duration: 1.15, delay: 0.4, ease: easeApple }));
    });
    // Keep the resting spots relative to the stage when the window changes size.
    let width = box.width;
    const onResize = () => {
      const now = host.getBoundingClientRect();
      if (now.width === width) return; // mobile toolbars only change the height
      width = now.width;
      dead = true;
      controls.forEach((c) => c.stop());
      plan.forEach((p, i) => {
        const rest = now.width < 1024 ? p.restSmall : p.rest;
        root.querySelector<HTMLElement>(`[data-outline="${i}"]`)!.style.opacity = "0";
        animate(root.querySelector<HTMLElement>(`[data-cursor="${i}"]`)!, { x: rest[0] * now.width, y: rest[1] * now.height }, { duration: 0 });
      });
    };
    addEventListener("resize", onResize);
    return () => { removeEventListener("resize", onResize); dead = true; controls.forEach((c) => c.stop()); };
  }, [run, reduced, stage]);

  return (
    <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden motion-reduce:hidden">
      {agents.map((a, i) => (
        <div key={a.id}>
          <div data-outline={i} className="absolute opacity-0" style={{ border: `1.5px solid ${a.color}` }}>
            {["-left-1 -top-1", "-right-1 -top-1", "-left-1 -bottom-1", "-right-1 -bottom-1"].map((c) => (
              <span key={c} className={`absolute size-[7px] bg-black ${c}`} style={{ border: `1.5px solid ${a.color}` }} />
            ))}
          </div>
          <div data-cursor={i} className="absolute left-0 top-0 opacity-0">
            <svg width="22" height="24" viewBox="0 0 22 24" style={{ filter: "drop-shadow(0 2px 5px rgb(0 0 0 / .55))" }}>
              <path d="M2 1.6 19.6 11 11.4 13.3 7.2 21z" fill={a.color} stroke="#000" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            <span className="ml-4 block w-max rounded-full rounded-tl-[4px] px-2.5 py-[3px] text-[13px] font-medium leading-tight tracking-[-0.01em] text-black max-lg:text-[12px]" style={{ background: a.color }}>
              {a.name}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

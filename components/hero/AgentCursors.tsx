"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { agents, crewColors } from "@/content/agents";
import { easeApple } from "@/lib/motion";

/** Which element each agent places, when, and where it rests afterwards (share of the stage). */
const plan = [
  { target: "first", at: 1.5, from: [-0.1, 0.2], rest: [0.3, 0.2], restSmall: [0.1, 0.36] },
  { target: "last", at: 1.75, from: [1.1, 0.1], rest: [0.62, 0.155], restSmall: [0.72, 0.34] },
  { target: "actions", at: 0.9, from: [1.1, 0.9], rest: [0.755, 0.56], restSmall: [0.7, 0.515] },
  { target: "headline", at: 0.5, from: [-0.1, 0.95], rest: [0.235, 0.66], restSmall: [0.06, 0.58] },
] as const;

/** Where the 13 letter cursors settle afterwards: scattered, clear of the name and the copy. */
const scatter = [
  [0.07, 0.17], [0.19, 0.23], [0.14, 0.61], [0.27, 0.12], [0.34, 0.55], [0.22, 0.72], [0.045, 0.52],
  [0.71, 0.1], [0.82, 0.21], [0.93, 0.13], [0.67, 0.6], [0.88, 0.56], [0.955, 0.66],
];
const scatterSmall = [
  [0.05, 0.31], [0.9, 0.3], [0.13, 0.43], [0.84, 0.45], [0.03, 0.52], [0.93, 0.55], [0.2, 0.64],
  [0.78, 0.63], [0.6, 0.29], [0.34, 0.3], [0.1, 0.6], [0.9, 0.38], [0.72, 0.68],
];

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
      (now.width < 1024 ? scatterSmall : scatter).forEach((spot, i) => {
        animate(root.querySelector<HTMLElement>(`[data-carrier="${i}"]`)!, { x: spot[0] * now.width, y: spot[1] * now.height }, { duration: 0 });
      });
    };
    addEventListener("resize", onResize);
    // Thirteen letters, thirteen cursors: each one flies its letter in, lets go and wanders off.
    host.querySelectorAll<HTMLElement>("[data-letter]").forEach(async (letter, i) => {
      const cursor = root.querySelector<HTMLElement>(`[data-carrier="${i}"]`)!;
      const r = letter.getBoundingClientRect();
      const home = { x: r.left - box.left + r.width * 0.62, y: r.top - box.top + r.height * 0.62 };
      const angle = i * 2.4 + 0.6;
      const from = { x: Math.cos(angle) * box.width * 0.62, y: Math.sin(angle) * box.height * 0.7 };
      const bend = { x: from.x * 0.42 - from.y * 0.24, y: from.y * 0.42 + from.x * 0.16 };
      const timing = { duration: 1.15, delay: 0.1 + i * 0.075, ease: easeApple, times: [0, 0.5, 1] };
      letter.style.animation = "none";
      cursor.style.opacity = "1";
      const fly = [
        animate(letter, { x: [from.x, bend.x, 0], y: [from.y, bend.y, 0], rotate: [i % 2 ? 50 : -50, i % 2 ? -14 : 14, 0] }, timing),
        animate(cursor, { x: [home.x + from.x, home.x + bend.x, home.x], y: [home.y + from.y, home.y + bend.y, home.y] }, timing),
      ];
      controls.push(...fly);
      await fly[1];
      if (dead) return;
      const spot = (small ? scatterSmall : scatter)[i];
      controls.push(animate(cursor, { x: spot[0] * box.width, y: spot[1] * box.height, rotate: ((i * 47) % 70) - 35 }, { duration: 1.5, delay: 0.25 + (i % 5) * 0.12, ease: easeApple }));
    });
    return () => { host.querySelectorAll<HTMLElement>("[data-letter]").forEach((l) => { l.style.transform = "none"; }); removeEventListener("resize", onResize); dead = true; controls.forEach((c) => c.stop()); };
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
          <div data-cursor={i} className="absolute left-0 top-0 opacity-0"><AgentCursor agent={a} /></div>
        </div>
      ))}
      {scatter.map((_, i) => (
        <div key={i} data-carrier={i} className="absolute left-0 top-0 opacity-0">
          <AgentCursor agent={{ id: `carrier-${i}`, name: "", color: crewColors[i + 4] }} small tag={false} />
        </div>
      ))}
    </div>
  );
}

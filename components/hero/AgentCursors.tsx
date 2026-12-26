"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { agents, crewColors } from "@/content/agents";
import { easeApple } from "@/lib/motion";
import type { ScreenId } from "./screens";
import type { Swarm } from "./swarm";

/** Each named agent's round on the screens: screen, position on it, and seconds to stay. Order matches `agents`. */
const rounds: [ScreenId, number, number, number][][] = [
  [["code", 0.62, 0.2, 0.9], ["code", 0.7, 0.36, 0.7], ["code", 0.78, 0.52, 1.1], ["code", 0.6, 0.68, 0.7], ["code", 0.82, 0.84, 1.2]],
  [["latency", 0.3, 0.6, 0.8], ["latency", 0.56, 0.74, 0.9], ["latency", 0.86, 0.86, 1.3], ["latency", 0.34, 0.3, 1]],
  [["graph", 0.3, 0.6, 0.8], ["graph", 0.54, 0.32, 0.9], ["graph", 0.56, 0.88, 0.8], ["graph", 0.75, 0.6, 1.1], ["graph", 0.14, 0.6, 0.6]],
  [["graph", 0.9, 0.62, 1.2], ["leetcode", 0.6, 0.7, 1], ["latency", 0.6, 0.4, 1], ["graph", 0.62, 0.12, 0.8], ["code", 0.4, 0.5, 1.1], ["icpc", 0.7, 0.7, 1]],
];

/** Which element each agent places first, and when. */
const plan = [
  { target: "first", at: 1.5, from: [-0.1, 0.2] },
  { target: "last", at: 1.75, from: [1.1, 0.1] },
  { target: "actions", at: 0.9, from: [1.1, 0.9] },
  { target: "headline", at: 0.5, from: [-0.1, 0.95] },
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

export function AgentCursors({ stage, run, swarm }: { stage: React.RefObject<HTMLDivElement | null>; run: number; swarm: React.RefObject<Swarm | null> }) {
  const layer = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = layer.current, host = stage.current;
    if (!root || !host || reduced) return;
    const controls: { stop: () => void }[] = [];
    let dead = false;
    /** Cursors that finished their first job and now move on their own. */
    const working = new Map<number, { x: number; y: number; step: number; until: number; el: HTMLElement }>();
    const drifting = new Map<number, { x: number; y: number; tilt: number; el: HTMLElement }>();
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

      cursor.style.opacity = "1";
      await play(animate(cursor, { x: [p.from[0] * box.width, b.x - 4], y: [p.from[1] * box.height, b.y - 4] }, { duration: 0.8, delay: p.at, ease: easeApple }));
      if (dead) return;
      // Drag out the frame, nudge the element into line, let go.
      play(animate(outline, { opacity: [0, 1], clipPath: ["inset(-5px 100% 100% -5px)", "inset(-5px -5px -5px -5px)"] }, { duration: 0.55, ease: easeApple }));
      play(animate(el, { y: [0, -9, 0] }, { duration: 0.75, ease: easeApple }));
      await play(animate(cursor, { x: b.x + b.w, y: b.y + b.h }, { duration: 0.55, ease: easeApple }));
      if (dead) return;
      play(animate(outline, { opacity: 0 }, { duration: 0.35, delay: 0.45 }));
await new Promise((next) => setTimeout(next, 380));
      if (!dead) working.set(i, { x: b.x + b.w, y: b.y + b.h, step: i, until: 0, el: cursor });
    });
    // From here on they work: follow points on the 3D screens, click, move to the next one.
    let frame = 0, last = performance.now(), size = { w: box.width, h: box.height };
    const measure = () => { const now = host.getBoundingClientRect(); size = { w: now.width, h: now.height }; };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      working.forEach((w, i) => {
        const round = rounds[i], [screen, u, v, stay] = round[w.step % round.length];
        const at = swarm.current?.locate(screen, u, v);
        if (!at) return;
        const gx = Math.min(Math.max(at.x, 6), size.w - 104), gy = Math.min(Math.max(at.y, 70), size.h - 60);
        const dx = gx - w.x, dy = gy - w.y, far = Math.hypot(dx, dy), k = 1 - Math.exp(-dt * 3.4);
        // A slight arc, so they glide rather than run on rails.
        w.x += dx * k - dy * k * 0.16 * Math.min(1, far / 160);
        w.y += dy * k + dx * k * 0.16 * Math.min(1, far / 160);
        w.el.style.transform = `translate3d(${w.x}px, ${w.y}px, 0)`;
        if (far < 7 && !w.until) {
          w.until = now + stay * 1000;
          w.el.querySelector("[data-ring]")?.animate([{ transform: "scale(0.3)", opacity: 1 }, { transform: "scale(2.4)", opacity: 0 }], { duration: 620, easing: "ease-out" });
        }
        if (w.until && now > w.until) { w.until = 0; w.step++; }
      });
      drifting.forEach((d, i) => {
        const t = now / 1000, x = d.x * size.w + Math.sin(t * (0.35 + (i % 4) * 0.09) + i * 2) * 26, y = d.y * size.h + Math.cos(t * (0.3 + (i % 5) * 0.07) + i) * 20;
        d.el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${d.tilt + Math.sin(t * 0.6 + i) * 10}deg)`;
      });
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(loop); }
    });
    seen.observe(host);
    addEventListener("resize", measure);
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
      const tilt = ((i * 47) % 70) - 35;
      const leave = animate(cursor, { x: spot[0] * box.width, y: spot[1] * box.height, rotate: tilt }, { duration: 1.5, delay: 0.25 + (i % 5) * 0.12, ease: easeApple });
      controls.push(leave);
      await leave;
      if (!dead) drifting.set(i, { x: spot[0], y: spot[1], tilt, el: cursor });
    });
    return () => { host.querySelectorAll<HTMLElement>("[data-letter]").forEach((l) => { l.style.transform = "none"; }); removeEventListener("resize", measure); seen.disconnect(); cancelAnimationFrame(frame); dead = true; controls.forEach((c) => c.stop()); };
  }, [run, reduced, stage, swarm]);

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
            <span data-ring className="absolute -left-3 -top-3 size-8 rounded-full opacity-0" style={{ border: `2px solid ${a.color}` }} />
            <AgentCursor agent={a} />
          </div>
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

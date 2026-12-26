"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { agents, crewColors } from "@/content/agents";

type Kind = "heading" | "card" | "row";
type Target = { el: HTMLElement; kind: Kind; state: "hidden" | "queued" | "running" | "done"; seen: boolean; timers: number[] };
type Job = { target: Target; start: number; fly: number; drag: number; fromX: number; fromY: number };
/** Where an idle cursor hovers and which way it points. */
type Spot = { x: number; y: number; tilt: number };
type Worker = { el: HTMLElement; x: number; y: number; tilt: number };
type Agent = { cursor: HTMLElement; workers: Worker[]; frame: HTMLElement; x: number; y: number; job: Job | null; last: { target: Target; until: number } | null; opacity: string };
type Box = { x: number; y: number; w: number; h: number };

const FLY = 240;
const DRAG: Record<Kind, number> = { heading: 560, card: 600, row: 380 };
/** Nothing stays hidden on screen longer than this, whatever the agents are doing. */
const FAILSAFE = 1200;
const SLIDE = 90;
const TILT = 1.6;
/** Small untagged helpers behind each leader, and how they trail it while it works. */
const FLOCK = [{ x: -30, y: 26, pace: 9 }, { x: 34, y: -26, pace: 7 }, { x: -14, y: 58, pace: 5.5 }];
/** Stable pseudo-random number in 0..1, so a layout is irregular but never flickers. */
const noise = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function reveal(target: Target) {
  if (target.state === "done") return;
  target.state = "done";
  target.timers.forEach(clearTimeout);
  for (const p of ["opacity", "clip-path", "transform", "transition", "will-change"]) target.el.style.removeProperty(p);
  if (!target.el.getAttribute("style")) target.el.removeAttribute("style");
}

/**
 * The four agents build the page below the hero. Any element with data-build="heading | card | row"
 * is hidden after mount if it is still off screen, then framed and placed by a cursor as it arrives.
 * Without JavaScript, or with reduced motion, nothing is ever hidden.
 */
export function AgentLayer() {
  const layer = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = layer.current;
    if (!root || reduced) return;

    let vw = document.documentElement.clientWidth;
    let vh = window.innerHeight;
    const pending = new Map<Element, Target>();
    const queue: Target[] = [];
    const hero = document.querySelector("main > :first-child");
    const sections = [...document.querySelectorAll("main > *, #contact")];

    const crew: Agent[] = agents.map((_, i) => ({
      cursor: root.querySelector<HTMLElement>(`[data-cursor="${i}"]`)!,
      workers: FLOCK.map((_, k) => ({ el: root.querySelector<HTMLElement>(`[data-worker="${i}-${k}"]`)!, x: 0, y: 0, tilt: 0 })),
      frame: root.querySelector<HTMLElement>(`[data-frame="${i}"]`)!,
      x: 0, y: 0, job: null, last: null, opacity: "0",
    }));
    const staff = () => (vw < 768 ? 2 : crew.length);
    const helpers = () => (vw < 768 ? 2 : FLOCK.length);

    // Idle cursors scatter over an irregular grid, dealt afresh for every section.
    let spots: Spot[] = [];
    let dealt = -1;
    const deal = (seed: number) => {
      dealt = seed;
      const small = vw < 768;
      const cols = small ? 2 : 4, rows = small ? 3 : 4, count = cols * rows;
      spots = Array.from({ length: count }, (_, n) => {
        const cell = (n * 5 + seed * 7 + 3) % count;
        let spot = { x: 0, y: 0 };
        // A few tries each to land in a gap rather than on text.
        for (let attempt = 0; attempt < 5; attempt++) {
          const id = n * 17 + seed * 101 + attempt * 7;
          spot = {
            x: vw * 0.02 + ((cell % cols) + 0.08 + noise(id) * 0.8) * ((vw * 0.92) / cols),
            y: 84 + (Math.floor(cell / cols) + 0.05 + noise(id + 0.5) * 0.85) * ((vh - 150) / rows),
          };
          const onText = (dx: number, dy: number) => document.elementFromPoint(spot.x + dx, spot.y + dy)?.closest("p, h1, h2, h3, li, a, button");
          if (!onText(8, 8) && !(n < staff() && onText(60, 34))) break;
        }
        return { ...spot, tilt: (noise(n * 3 + seed * 31) - 0.5) * (n < staff() ? 64 : 200) };
      });
    };
    /** Cursor n's idle position now: its spot, a slow drift, a little scroll lag, and a step back from the pointer. */
    const pointer = { x: -999, y: -999 };
    const hover = (n: number, now: number): Spot => {
      const s = spots[n];
      const speed = 0.00025 + noise(n) * 0.0004;
      const roam = n < staff() ? 4.5 : 2;
      let x = s.x + Math.sin(now * speed + n * 2.4) * 20 * roam;
      let y = s.y + Math.cos(now * speed * 0.8 + n * 1.7) * 16 * roam * 0.8 + lag * (0.4 + noise(n + 40) * 0.8);
      const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy) || 1;
      if (d < 150) { x += (dx / d) * (150 - d); y += (dy / d) * (150 - d); }
      return { x: clamp(x, 4, vw - 24), y: clamp(y, 72, vh - 40), tilt: s.tilt + Math.sin(now * speed * 1.3 + n) * 9 };
    };
    deal(0);
    crew.forEach((a, i) => {
      Object.assign(a, { x: spots[i].x, y: spots[i].y });
      a.workers.forEach((w, k) => Object.assign(w, spots[k < helpers() && i < staff() ? staff() + i * helpers() + k : 0]));
    });

    // Loop. Idles while the hero, which has its own cursors, fills the screen. Hidden tabs pause it by themselves.
    let raf = 0;
    let previous = 0;
    let lag = 0;
    let scrolled = window.scrollY;
    const wake = () => { if (!raf) { previous = performance.now(); raf = requestAnimationFrame(tick); } };

    const box = ({ el }: Target, tx = 0): Box => {
      const r = el.getBoundingClientRect();
      const w = el.offsetWidth, h = el.offsetHeight;
      return { x: r.left + r.width / 2 - tx - w / 2, y: r.top + r.height / 2 - h / 2, w, h };
    };
    const place = (frame: HTMLElement, b: Box, w: number, h: number, tilt = 0) => {
      frame.style.width = `${w + 16}px`;
      frame.style.height = `${h + 12}px`;
      frame.style.transform = `translate3d(${b.x - 8}px, ${b.y - 6}px, 0) rotate(${tilt}deg)`;
    };

    function assign(now: number) {
      while (queue.length) {
        const target = queue[0];
        if (target.state !== "queued") { queue.shift(); continue; }
        const b = box(target);
        let best: Agent | null = null;
        for (const a of crew.slice(0, staff())) {
          if (!a.job && (!best || Math.hypot(a.x - b.x, a.y - b.y) < Math.hypot(best.x - b.x, best.y - b.y))) best = a;
        }
        if (!best) return;
        queue.shift();
        const rush = queue.length > 0 ? 0.6 : 1;
        target.state = "running";
        best.job = { target, start: now, fly: FLY * rush, drag: DRAG[target.kind] * rush, fromX: best.x, fromY: best.y };
      }
    }

    function tick(now: number) {
      raf = 0;
      const dt = Math.min(64, now - previous) / 1000;
      previous = now;

      // Reads first.
      const y = window.scrollY;
      lag = clamp(lag - (y - scrolled) * 0.22, -90, 90) * Math.exp(-dt * 5);
      if (y !== scrolled) {
        for (const t of pending.values()) {
          const r = t.el.getBoundingClientRect();
          if (r.bottom < 0 || r.right < 0) { reveal(t); io.unobserve(t.el); pending.delete(t.el); }
        }
      }
      scrolled = y;
      assign(now);
      const inHero = hero ? hero.getBoundingClientRect().bottom > vh * 0.45 : false;
      const here = sections.findIndex((el) => { const r = el.getBoundingClientRect(); return r.top <= vh * 0.5 && r.bottom > vh * 0.5; });
      if (here >= 0 && here !== dealt) deal(here);
      const boxes = crew.map((a) => {
        const t = a.job?.target ?? a.last?.target;
        if (!t) return null;
        const p = a.job ? clamp((now - a.job.start - a.job.fly) / a.job.drag, 0, 1) : 1;
        const tx = t.kind === "card" && t.state === "running" && p > 0 ? SLIDE * (1 - easeOut(p)) : 0;
        return { b: box(t, Number(t.el.dataset.tx ?? 0)), p, tx };
      });

      // Then writes.
      crew.forEach((a, i) => {
        const read = boxes[i];
        // While the leader drags, its workers hold the other three corners of this frame.
        let grip: Box | null = null;
        let opacity = i >= staff() || inHero ? "0" : "1";

        if (a.job && read) {
          opacity = "1";
          const { job } = a;
          const { target } = job;
          const { b, p, tx } = read;
          const card = target.kind === "card";
          const flying = clamp((now - job.start) / job.fly, 0, 1);

          if (flying < 1) {
            const e = easeInOut(flying);
            a.x = job.fromX + (b.x - 8 + (card ? SLIDE : 0) - job.fromX) * e;
            a.y = job.fromY + (b.y - 6 - job.fromY) * e;
          } else {
            const e = card ? easeOut(p) : easeInOut(p);
            const { style } = target.el;
            const w = card ? b.w * clamp(easeOut(p * 2.2), 0, 1) : b.w * e;
            const h = card ? b.h * clamp(easeOut(p * 2.2), 0, 1) : b.h * Math.min(1, e * 1.4);
            const tilt = card ? TILT * (1 - e) : 0;
            if (target.state === "running") {
              if (card) {
                style.opacity = String(clamp(p * 2.6, 0, 1));
                style.transform = `translate3d(${tx}px, 0, 0) rotate(${tilt}deg)`;
                target.el.dataset.tx = String(tx);
              } else {
                style.opacity = "1";
                style.clipPath = `inset(-24px ${(1 - e) * b.w - 24 * e}px -28px -24px)`;
              }
            }
            a.last = null;
            a.frame.style.opacity = "1";
            // The pale agent colours need darkening to show up on a light section.
            const light = target.el.closest("[data-tone]")?.getAttribute("data-tone") === "light";
            a.frame.style.setProperty("--handle", light ? "#fff" : "#000");
            a.frame.style.setProperty("--edge", light ? `color-mix(in srgb, ${agents[i].color} 62%, #000)` : agents[i].color);
            place(a.frame, { ...b, x: b.x + tx }, w, h, tilt);
            grip = { x: b.x + tx - 8, y: b.y - 6, w: w + 16, h: h + 12 };
            a.x = b.x + tx + w + 8;
            a.y = b.y + h + 6;
            if (p >= 1) {
              reveal(target);
              delete target.el.dataset.tx;
              a.frame.style.opacity = "0";
              a.last = { target, until: now + 260 };
              a.job = null;
            }
          }
          // Tall elements run off the screen; the hand that carries them does not.
          a.x = clamp(a.x, 2, vw - 24);
          a.y = clamp(a.y, 70, vh - 56);
        } else {
          if (a.last && read) {
            if (now > a.last.until) a.last = null;
            else place(a.frame, read.b, read.b.w, read.b.h);
          }
          if (i < staff()) {
            const goal = hover(i, now);
            const k = 1 - Math.exp(-dt * (2 + noise(i) * 1.6));
            a.x += (goal.x - a.x) * k;
            a.y += (goal.y - a.y) * k;
          }
        }

        a.cursor.toggleAttribute("data-quiet", a.x > vw - 92);
        a.cursor.style.setProperty("--tilt", a.job ? "0deg" : `${spots[i]?.tilt ?? 0}deg`);
        if (a.opacity !== opacity) {
          a.opacity = opacity;
          a.cursor.style.opacity = opacity;
          a.workers.forEach((w, k) => { w.el.style.opacity = k < helpers() ? opacity : "0"; });
        }
        a.workers.forEach((w, k) => {
          if (i >= staff() || k >= helpers()) return;
          let tilt = 0;
          let gx: number, gy: number, pace = FLOCK[k].pace;
          if (grip) {
            gx = clamp(grip.x + (k === 1 ? grip.w : 0), 2, vw - 18);
            gy = clamp(grip.y + (k === 2 ? grip.h : 0), 64, vh - 24);
            pace = 24 - k * 3;
          } else if (a.job) {
            gx = a.x + FLOCK[k].x;
            gy = a.y + FLOCK[k].y;
          } else {
            const n = staff() + i * helpers() + k;
            ({ x: gx, y: gy, tilt } = hover(n, now));
            pace = 1.6 + noise(n) * 2;
          }
          const pull = 1 - Math.exp(-dt * pace);
          w.x += (gx - w.x) * pull;
          w.y += (gy - w.y) * pull;
          w.tilt += (tilt - w.tilt) * pull;
          w.el.style.transform = `translate3d(${w.x}px, ${w.y}px, 0) rotate(${w.tilt}deg)`;
        });
        a.cursor.style.transform = `translate3d(${a.x}px, ${a.y}px, 0)`;
      });

      if (!inHero || queue.length || crew.some((a) => a.job || a.last)) raf = requestAnimationFrame(tick);
    }

    const finish = (t: Target) => { reveal(t); delete t.el.dataset.tx; io.unobserve(t.el); pending.delete(t.el); };
    const enqueue = (t: Target) => {
      if (t.state !== "hidden") return;
      t.state = "queued";
      io.unobserve(t.el);
      queue.push(t);
      wake();
    };

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const t = pending.get(e.target);
        if (!t || t.state !== "hidden") continue;
        if (!e.isIntersecting) {
          t.seen = false;
          t.timers.forEach(clearTimeout);
          t.timers = [];
          if (e.boundingClientRect.bottom < 0 || e.boundingClientRect.right < 0) finish(t);
          continue;
        }
        if (!t.seen) {
          t.seen = true;
          // Timers, not frames, so these hold even if animation frames stall.
          t.timers = [window.setTimeout(() => enqueue(t), 250), window.setTimeout(() => finish(t), FAILSAFE)];
        }
        if (e.intersectionRatio >= 0.12 || e.intersectionRect.height > vh * 0.14) enqueue(t);
      }
    }, { threshold: [0, 0.06, 0.12, 0.2] });

    for (const el of document.querySelectorAll<HTMLElement>("[data-build]")) {
      const r = el.getBoundingClientRect();
      if ((r.top < vh && r.left < vw) || el.parentElement?.closest("[data-build]")) continue;
      const t: Target = { el, kind: el.dataset.build as Kind, state: "hidden", seen: false, timers: [] };
      el.style.transition = "none";
      el.style.opacity = "0";
      pending.set(el, t);
      io.observe(el);
    }

    const finishAll = () => [...pending.values()].forEach(finish);
    const onFocus = (e: FocusEvent) => {
      const el = (e.target as Element).closest?.("[data-build]");
      const t = el && pending.get(el);
      if (t) finish(t);
    };
    const onResize = () => { vw = document.documentElement.clientWidth; vh = window.innerHeight; deal(Math.max(0, dealt)); crew.forEach((a) => { a.opacity = ""; }); wake(); };
    const onPointer = (e: PointerEvent) => { if (e.pointerType === "mouse") { pointer.x = e.clientX; pointer.y = e.clientY; } };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("beforeprint", finishAll);
    document.addEventListener("focusin", onFocus);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      finishAll();
      crew.forEach((a) => { a.cursor.style.opacity = "0"; a.opacity = "0"; a.workers.forEach((w) => { w.el.style.opacity = "0"; }); a.frame.style.opacity = "0"; });
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("beforeprint", finishAll);
      document.removeEventListener("focusin", onFocus);
    };
  }, [reduced]);

  return (
    <div
      ref={layer}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden transition-opacity duration-200 motion-reduce:hidden print:hidden [body:has([aria-modal=true])_&]:opacity-0"
    >
      {agents.map((a, i) => (
        <div key={a.id}>
          <div data-frame={i} className="absolute top-0 left-0 opacity-0 transition-opacity duration-200" style={{ border: "1.5px solid var(--edge)" }}>
            {["-left-1 -top-1", "-right-1 -top-1", "-left-1 -bottom-1", "-right-1 -bottom-1"].map((c) => (
              <span key={c} className={`absolute size-[7px] ${c}`} style={{ border: "1.5px solid var(--edge)", background: "var(--handle, #000)" }} />
            ))}
          </div>
          {FLOCK.map((_, k) => (
            <div key={k} data-worker={`${i}-${k}`} className="absolute top-0 left-0 origin-top-left opacity-0 transition-opacity duration-300">
              <div className="origin-top-left scale-75"><AgentCursor agent={{ ...a, color: crewColors[agents.length + i * FLOCK.length + k] }} small tag={false} /></div>
            </div>
          ))}
          <div data-cursor={i} className="absolute top-0 left-0 opacity-0 transition-opacity duration-300 [&_span]:transition-opacity [&_span]:duration-200 data-quiet:[&_span]:opacity-0 [&>div>svg]:origin-[3px_3px] [&>div>svg]:rotate-(--tilt) [&>div>svg]:transition-[rotate] [&>div>svg]:duration-500">
            <div className="md:hidden"><AgentCursor agent={a} small /></div>
            <div className="max-md:hidden"><AgentCursor agent={a} /></div>
          </div>
        </div>
      ))}
    </div>
  );
}

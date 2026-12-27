"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { scrollPage } from "@/components/providers/SmoothScroll";
import { CURSOR_PATH } from "@/components/ui/AgentCursor";
import { navCopy, stops } from "@/content/nav";
import { profile } from "@/content/profile";
import type { Tone } from "@/content/types";
import { between, indexOf, placeAt, scrollAt } from "@/lib/track";
import { GBMark } from "./GBMark";
import { useSectionAtLine } from "./useSectionAtLine";

const NAV_LINE = 38;
const HERO = { id: "hero", tone: "dark" } as const;
/** Dense enough for 4.5:1 text over any image. */
const tint: Record<Tone, string> = { dark: "rgb(28 28 30 / 0.74)", light: "rgb(255 255 255 / 0.76)" };
const item = "relative flex h-12 flex-1 items-center justify-center text-[0.9375rem] font-medium sm:flex-none sm:px-3.5";

function Pointer({ className = "", color }: { className?: string; color: string }) {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" className={className} style={{ filter: "drop-shadow(0 2px 4px rgb(0 0 0 / .4))" }}>
      <path d={CURSOR_PATH} fill={color} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" className="transition-[fill] duration-300" />
    </svg>
  );
}

/**
 * The navbar is the page's scrollbar. A cursor carries a tag along the section names as the page scrolls;
 * a name jumps there, and dragging the tag flies through the page.
 */
export function Navbar() {
  const behind = useSectionAtLine(NAV_LINE, HERO);
  const [current, setCurrent] = useState(0);
  const [dragging, setDragging] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLUListElement>(null);
  const lit = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const hand = useRef<HTMLSpanElement>(null);
  const frame = useRef<HTMLSpanElement>(null);
  /** While set, the tag follows this x instead of the page. */
  const held = useRef<{ x: number; until: number } | null>(null);
  const grab = useRef<{ id: number; startX: number; offset: number; moved: boolean } | null>(null);
  const geometry = useRef({ tops: [0], centres: [0], widths: [0], width: 1, wide: true });
  const shown = useRef(-1);
  const wake = useRef(() => {});

  useLayoutEffect(() => {
    const box = track.current!, list = names.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const measure = () => {
      const left = box.getBoundingClientRect().left, max = document.documentElement.scrollHeight - innerHeight;
      const rects = [...list.children].map((el) => el.getBoundingClientRect());
      geometry.current = {
        tops: stops.map((s) => { const el = document.getElementById(s.id); return el ? Math.min(max, Math.round(el.getBoundingClientRect().top + scrollY)) : 0; }),
        centres: rects.map((r) => r.left - left + r.width / 2),
        widths: rects.map((r) => r.width),
        width: box.clientWidth,
        wide: matchMedia("(min-width: 640px)").matches,
      };
    };

    const paint = () => {
      const { centres, widths, width, wide } = geometry.current;
      const x = shown.current, place = indexOf(centres, x);
      let half: number;
      if (wide) {
        half = between(widths, place) / 2;
        lit.current!.style.clipPath = `inset(8px ${width - x - half}px 8px ${x - half}px round 5px 16px 16px 16px)`;
      } else {
        half = tag.current!.offsetWidth / 2;
      }
      // On a phone the tag is wider than the gap between dots, so it stops at the ends of the track.
      const at = wide ? x : Math.min(Math.max(x, half), width - half);
      tag.current!.style.transform = `translate3d(${at - half}px, 0, 0)`;
      hand.current!.style.transform = `translate3d(${at + half - 9}px, 0, 0)`;
      box.style.opacity = "1";
    };

    const tick = () => {
      raf = 0;
      const { tops, centres } = geometry.current, y = scrollY;
      const page = between(centres, placeAt(tops, y));
      const hold = held.current;
      if (hold && !grab.current && (Math.abs(page - hold.x) < 3 || performance.now() > hold.until)) held.current = null;
      const goal = held.current?.x ?? page;
      const gap = goal - shown.current;
      shown.current = shown.current < 0 || reduced.matches || Math.abs(gap) < 0.3 ? goal : shown.current + gap * (grab.current ? 0.55 : 0.28);
      paint();
      // The name changes once its section fills the upper part of the screen.
      const line = y + innerHeight * 0.4;
      setCurrent(y >= tops[tops.length - 1] - 2 ? tops.length - 1 : Math.max(0, tops.findLastIndex((t) => t <= line)));
      if (shown.current !== goal || held.current) raf = requestAnimationFrame(tick);
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(tick); };
    wake.current = run;

    measure();
    shown.current = -1;
    tick();
    // Sections change height as the gallery and films settle.
    const observer = new ResizeObserver(() => { measure(); run(); });
    [box, list, document.body].forEach((el) => observer.observe(el));
    addEventListener("scroll", run, { passive: true });
    return () => { cancelAnimationFrame(raf); observer.disconnect(); removeEventListener("scroll", run); };
  }, []);

  // The tag's own width depends on its text on a phone.
  useEffect(() => { wake.current(); }, [current]);

  const localX = (e: ReactPointerEvent) => e.clientX - track.current!.getBoundingClientRect().left;
  const onDown = (e: ReactPointerEvent) => {
    if (e.button) return;
    const x = localX(e), offset = shown.current - x;
    // Grabbing the tag keeps it under the same spot of the finger; elsewhere it comes to the finger.
    grab.current = { id: e.pointerId, startX: x, offset: Math.abs(offset) < 44 ? offset : 0, moved: false };
  };
  const onMove = (e: ReactPointerEvent) => {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    const x = localX(e);
    if (!g.moved) {
      if (Math.abs(x - g.startX) < 5) return;
      g.moved = true;
      track.current!.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    const { tops, centres } = geometry.current;
    const to = Math.min(Math.max(x + g.offset, centres[0]), centres[centres.length - 1]);
    held.current = { x: to, until: Infinity };
    scrollPage(scrollAt(tops, indexOf(centres, to)));
    wake.current();
  };
  const onUp = () => {
    const g = grab.current;
    grab.current = null;
    if (!g?.moved) return;
    if (held.current) held.current.until = performance.now() + 900;
    // The click that ends a drag comes right after this and must not follow a link.
    setTimeout(() => setDragging(false), 0);
    wake.current();
  };

  /** Frames whichever name the mouse is on, the way the crew frames what it builds. */
  const point = (i: number | null) => {
    const el = frame.current!, { centres, widths, wide } = geometry.current;
    if (i === null || !wide) { el.style.opacity = "0"; return; }
    el.style.width = `${widths[i] - 8}px`;
    el.style.transform = `translate3d(${centres[i] - widths[i] / 2 + 4}px, 0, 0)`;
    el.style.color = stops[i].color;
    el.style.opacity = i === current ? "0" : "1";
  };

  const { color, label } = stops[current];
  return (
    <header className="pointer-events-none fixed inset-x-0 top-[max(14px,calc(env(safe-area-inset-top)+4px))] z-50 flex justify-center px-3">
      <div
        data-tone={behind.tone}
        style={{ "--glass-tint": tint[behind.tone] } as CSSProperties}
        className="glass pointer-events-auto flex h-[50px] w-full items-center rounded-full pr-[5px] pl-1.5 text-fg backdrop-blur-[22px] backdrop-saturate-[185%] transition-[background-color,border-color,box-shadow] duration-300 sm:w-auto"
      >
        <a href="#hero" aria-label={`${profile.name}, back to top`} className="grid h-11 w-12 shrink-0 place-items-center rounded-full -outline-offset-4">
          <GBMark className="h-[26px] w-auto" />
        </a>

        <nav aria-label={navCopy.label} className="min-w-0 flex-1">
          <div
            ref={track}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
            onPointerLeave={() => point(null)}
            onClickCapture={(e) => { if (dragging) { e.preventDefault(); e.stopPropagation(); } }}
            className={`relative mx-1 touch-pan-y select-none sm:mx-2 ${dragging ? "cursor-grabbing" : ""}`}
          >
            <ul ref={names} role="list" className="flex">
              {stops.map((s, i) => (
                <li key={s.id} className="flex flex-1 sm:flex-none">
                  <a
                    href={`#${s.id}`} draggable={false} aria-current={i === current ? "true" : undefined}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") point(i); }}
                    className={`${item} rounded-full -outline-offset-4`}
                  >
                    <span className="max-sm:sr-only">{s.label}</span>
                    <span aria-hidden="true" className="size-[5px] rounded-full bg-fg/45 sm:hidden" />
                  </a>
                </li>
              ))}
            </ul>

            {/* Same names in black on colour, shown only where the tag is, so letters change as it slides over them. */}
            <div ref={lit} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden text-black transition-[background-color] duration-300 sm:flex" style={{ background: color, clipPath: "inset(0 100% 0 0)" }}>
              {stops.map((s) => <span key={s.id} className={item}>{s.label}</span>)}
            </div>
            <span ref={tag} aria-hidden="true" className="pointer-events-none absolute top-[9px] left-0 flex h-[30px] items-center rounded-[5px_15px_15px_15px] px-3 text-[0.875rem] font-semibold whitespace-nowrap text-black transition-[background-color] duration-300 sm:hidden" style={{ background: color }}>{label}</span>

            <span ref={frame} aria-hidden="true" className="pointer-events-none absolute top-2 left-0 hidden h-8 border-[1.5px] border-current opacity-0 transition-[transform,width,opacity,color] duration-200 ease-apple motion-reduce:transition-none sm:block">
              {["-left-[4px] -top-[4px]", "-right-[4px] -top-[4px]", "-left-[4px] -bottom-[4px]", "-right-[4px] -bottom-[4px]"].map((c) => <span key={c} className={`absolute size-[6px] border-[1.5px] border-current bg-bg ${c}`} />)}
            </span>
            <span ref={hand} aria-hidden="true" className="pointer-events-none absolute top-[31px] left-0 z-10">
              <Pointer color={color} className={`block transition-transform duration-200 ease-apple ${dragging ? "scale-125" : ""}`} />
            </span>
            {/* A finger hides the tag, so its name also shows below the bar while dragging. */}
            {dragging && <span aria-hidden="true" className="absolute top-[62px] left-1/2 -translate-x-1/2 rounded-full px-4 py-1.5 text-[1.0625rem] font-semibold text-black sm:hidden" style={{ background: color }}>{label}</span>}
          </div>
        </nav>

        <a href={profile.resume} download className="relative flex h-10 shrink-0 items-center rounded-full bg-fg px-3.5 text-[0.9375rem] font-medium text-bg transition-[background-color,color,opacity] duration-300 before:absolute before:inset-x-0 before:-inset-y-0.5 hover:opacity-85 sm:px-4">
          {navCopy.resume}
        </a>
      </div>
    </header>
  );
}

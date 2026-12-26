"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { nav, profile } from "@/content/profile";
import type { Tone } from "@/content/types";
import { spring } from "@/lib/motion";
import { useSectionAtLine } from "./useSectionAtLine";

/** Vertical centre of the capsule: 14px offset plus half of its 52px height. */
const NAV_LINE = 40;
const READING_LINE = 0.4;
const HERO = { id: "hero", tone: "dark" } as const;
const lastLink = nav[nav.length - 1].href;

/** Denser than the default glass so labels keep 4.5:1 over any image, not just flat tones. */
const tint: Record<Tone, string> = { dark: "rgb(28 28 30 / 0.66)", light: "rgb(255 255 255 / 0.66)" };

/** Light catching the rim: bright along the top, a fainter return along the bottom. */
const rim: CSSProperties = {
  padding: 1,
  background: "linear-gradient(180deg, rgb(255 255 255 / 0.6), rgb(255 255 255 / 0.08) 38%, transparent 62%, rgb(255 255 255 / 0.24))",
  mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
};
const sheen: CSSProperties = { background: "radial-gradient(70% 30px at 50% 0, rgb(255 255 255 / 0.12), transparent)" };

export function Navbar() {
  const behind = useSectionAtLine(NAV_LINE, HERO);
  const reading = useSectionAtLine(READING_LINE, HERO);
  const [open, setOpen] = useState(false);
  const [scrollingDown, setScrollingDown] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const capsule = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const transition = reduced ? { duration: 0 } : spring;

  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - (scrollY.getPrevious() ?? 0);
    if (Math.abs(delta) > 2) setScrollingDown(delta > 0);
  });
  // A short footer may never reach the reading line, so the end of the page counts as its link.
  useMotionValueEvent(scrollYProgress, "change", (p) => setAtEnd(p > 0.998));

  const here = atEnd ? lastLink : `#${reading.id}`;
  const active = nav.find((link) => link.href === here)?.href;
  // The pill rests on the last active link while hidden, so it always has somewhere to slide from.
  const [pillOn, setPillOn] = useState(nav[0].href);
  if (active && active !== pillOn) setPillOn(active);

  const condensed = scrollingDown && behind.id !== HERO.id && !open;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!capsule.current?.contains(e.target as Node)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  };

  return (
    <motion.header
      layoutRoot
      className="pointer-events-none fixed inset-x-0 top-[max(14px,calc(env(safe-area-inset-top)+4px))] z-50 flex justify-center px-3"
    >
      <div
        ref={capsule}
        data-tone={behind.tone}
        onBlur={onBlur}
        style={{ "--glass-tint": tint[behind.tone] } as CSSProperties}
        className="glass pointer-events-auto relative backdrop-blur-[22px] backdrop-saturate-[185%] w-full max-w-[440px] rounded-[26px] text-[0.9375rem] tracking-[-0.012em] transition-[background-color,border-color,box-shadow] duration-300 md:w-auto md:max-w-none"
      >
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={sheen} />
        <span aria-hidden className="pointer-events-none absolute -inset-px rounded-[inherit]" style={rim} />

        <div
          className={`relative flex items-center justify-between transition-[height,padding,gap] duration-500 ease-apple ${
            condensed ? "h-[46px] pr-1 pl-4 md:gap-4" : "h-[50px] pr-1.5 pl-5 md:gap-8"
          }`}
        >
          <a
            href="#hero"
            onClick={() => setOpen(false)}
            className={`flex h-11 origin-left items-center rounded-full font-semibold whitespace-nowrap text-fg transition-[color,scale] duration-300 ease-apple ${condensed ? "scale-95" : ""}`}
          >
            {profile.name}
          </a>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-0.5">
              {nav.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={active === link.href ? "location" : undefined}
                    className="relative flex h-9 items-center rounded-full px-3.5 font-medium text-fg transition-colors duration-300 hover:bg-fg/8"
                  >
                    {pillOn === link.href && (
                      <motion.span
                        aria-hidden
                        layoutId="nav-pill"
                        layoutDependency={pillOn}
                        initial={false}
                        animate={{ opacity: active ? 1 : 0 }}
                        transition={transition}
                        style={{ borderRadius: 18 }}
                        className="absolute inset-0 bg-fg/14"
                      />
                    )}
                    <span className="relative">{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <a
              href={profile.resume}
              download
              className="relative flex h-9 items-center rounded-full bg-fg px-4 font-medium text-bg transition-[background-color,color,opacity,scale] duration-300 ease-apple before:absolute before:-inset-y-1 before:inset-x-0 hover:opacity-85 active:scale-[0.97]"
            >
              Resume
            </a>
            <button
              ref={toggle}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="nav-menu"
              onClick={() => setOpen((v) => !v)}
              className="relative grid size-11 place-items-center rounded-full text-fg transition-colors duration-300 md:hidden"
            >
              <Menu aria-hidden size={20} className={`col-start-1 row-start-1 transition-[opacity,rotate] duration-300 ease-apple ${open ? "rotate-45 opacity-0" : ""}`} />
              <X aria-hidden size={20} className={`col-start-1 row-start-1 transition-[opacity,rotate] duration-300 ease-apple ${open ? "" : "-rotate-45 opacity-0"}`} />
            </button>
          </div>
        </div>

        <motion.nav
          id="nav-menu"
          aria-label="Menu"
          inert={!open}
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={transition}
          className="relative overflow-hidden md:hidden"
        >
          <ul className="px-2 pt-1 pb-2">
            {nav.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active === link.href ? "location" : undefined}
                  className="flex h-13 items-center rounded-[18px] px-3 text-[1.375rem] font-semibold tracking-[-0.025em] text-fg -outline-offset-3 transition-colors duration-300 active:bg-fg/8 aria-[current]:bg-fg/14"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </motion.nav>
      </div>
    </motion.header>
  );
}

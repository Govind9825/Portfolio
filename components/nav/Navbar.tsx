"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { agents, crewColors } from "@/content/agents";
import { destinations, navStatus, paletteCopy, type Destination } from "@/content/nav-status";
import { profile } from "@/content/profile";
import type { Tone } from "@/content/types";
import { easeApple, spring } from "@/lib/motion";
import { GBMark } from "./GBMark";
import { useSectionAtLine } from "./useSectionAtLine";

const NAV_LINE = 38;
const READING_LINE = 0.4;
const HERO = { id: "hero", tone: "dark" } as const;
const ROW = 44;

/** Dense enough for 4.5:1 text over any image; denser still once it holds the list. */
const tint: Record<Tone, [string, string]> = {
  dark: ["rgb(28 28 30 / 0.7)", "rgb(22 22 24 / 0.88)"],
  light: ["rgb(255 255 255 / 0.7)", "rgb(255 255 255 / 0.88)"],
};

/** One line of agent activity, typed out whenever the section changes. */
function Status({ section }: { section: string }) {
  const reduced = useReducedMotion();
  const { agent: id, text } = navStatus[section] ?? navStatus.hero;
  const agent = agents.find((a) => a.id === id) ?? agents[0];
  const line = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const el = line.current;
    if (!el) return;
    if (first.current || reduced) {
      first.current = false;
      el.textContent = text;
      return;
    }
    let n = 0;
    const timer = setInterval(() => {
      el.textContent = text.slice(0, ++n);
      if (n >= text.length) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [text, reduced]);

  return (
    <span aria-hidden="true" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
      <span className="grid size-[22px] shrink-0 place-items-center rounded-full text-black transition-colors duration-300" style={{ background: agent.color, boxShadow: "0 0 0 1px rgb(0 0 0 / 0.12)" }}>
        {agent.icon ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd"><path d={agent.icon} /></svg>
        ) : (
          <span className="text-[12px] leading-none font-bold">{agent.name[0]}</span>
        )}
      </span>
      <span ref={line} className="truncate">{navStatus.hero.text}</span>
    </span>
  );
}

export function Navbar() {
  const behind = useSectionAtLine(NAV_LINE, HERO);
  const reading = useSectionAtLine(READING_LINE, HERO);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const refocus = useRef(false);

  const { scrollYProgress } = useScroll();
  useMotionValueEvent(scrollYProgress, "change", (p) => setAtEnd(p > 0.998));

  const matches = destinations.filter((d) => d.label.toLowerCase().includes(query.trim().toLowerCase()));

  const show = () => {
    setQuery("");
    setIndex(0);
    setOpen(true);
  };
  const hide = (returnFocus: boolean) => {
    refocus.current = returnFocus;
    setOpen(false);
  };

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
    else if (refocus.current) {
      refocus.current = false;
      trigger.current?.focus({ preventScroll: true });
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest?.("input, textarea, select, [contenteditable=true]");
      const combo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k";
      if (combo || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        if (document.querySelector('[aria-modal="true"]')) return;
        e.preventDefault();
        if (!open) show();
      } else if (e.key === "Escape" && open) hide(true);
    };
    const onPointer = (e: PointerEvent) => {
      if (open && !root.current?.contains(e.target as Node)) hide(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const choose = async (d: Destination) => {
    if (!d.copy) return hide(false);
    try {
      await navigator.clipboard.writeText(d.copy);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        hide(true);
      }, 900);
    } catch {
      window.location.href = `mailto:${d.copy}`;
    }
  };

  const onInputKey = (e: ReactKeyboardEvent) => {
    const n = matches.length;
    if (!n) return;
    if (e.key === "ArrowDown") setIndex((index + 1) % n);
    else if (e.key === "ArrowUp") setIndex((index - 1 + n) % n);
    else if (e.key === "Enter") document.getElementById(`nav-option-${index}`)?.click();
    else return;
    e.preventDefault();
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-[max(14px,calc(env(safe-area-inset-top)+4px))] z-50 flex justify-center px-3">
      <div
        ref={root}
        data-tone={behind.tone}
        onBlur={(e) => {
          if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) hide(false);
        }}
        style={{ "--glass-tint": tint[behind.tone][open ? 1 : 0] } as CSSProperties}
        className="glass pointer-events-auto relative w-full max-w-[460px] overflow-hidden rounded-[24px] text-[0.9375rem] text-fg backdrop-blur-[22px] backdrop-saturate-[185%] transition-[background-color,border-color,box-shadow] duration-300"
      >
        <div className="relative flex h-[46px] items-center pr-1 pl-1.5">
          <a href="#hero" aria-label={`${profile.name}, back to top`} onClick={() => hide(false)} className="grid h-11 w-11 shrink-0 sm:w-13 place-items-center rounded-full -outline-offset-4">
            <GBMark className="h-[26px] w-auto" />
          </a>
          {open ? (
            <input
              ref={input}
              role="combobox"
              aria-label={paletteCopy.open}
              aria-expanded="true"
              aria-controls="nav-options"
              aria-autocomplete="list"
              aria-activedescendant={matches.length ? `nav-option-${index}` : undefined}
              placeholder={paletteCopy.placeholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIndex(0);
              }}
              onKeyDown={onInputKey}
              autoComplete="off"
              className="h-11 min-w-0 flex-1 bg-transparent px-2 text-base text-fg caret-accent outline-none placeholder:text-dim"
            />
          ) : (
            <button ref={trigger} type="button" aria-label={paletteCopy.open} aria-haspopup="listbox" aria-expanded="false" onClick={show} className="flex h-11 min-w-0 flex-1 items-center rounded-full px-1 text-left text-[0.8125rem] sm:px-2 sm:text-[0.9375rem] -outline-offset-4">
              <Status section={atEnd ? "contact" : reading.id} />
            </button>
          )}
          <a
            href={profile.resume}
            download
            className="relative ml-1 flex h-9 shrink-0 items-center rounded-full bg-fg px-3 font-medium sm:px-4 text-bg transition-[background-color,color,opacity] duration-300 before:absolute before:inset-x-0 before:-inset-y-1 hover:opacity-85"
          >
            Resume
          </a>
          <motion.span aria-hidden="true" style={{ scaleX: scrollYProgress }} className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] origin-left rounded-full bg-accent" />
        </div>

        <motion.div
          inert={!open}
          initial={false}
          animate={{ height: open ? Math.max(1, matches.length) * ROW + 16 : 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.28, ease: easeApple }}
        >
          <div id="nav-options" role="listbox" aria-label={paletteCopy.open} className="relative p-2">
            {open && matches.length > 0 && (
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ y: index * ROW }}
                transition={reduced ? { duration: 0 } : spring}
                className="pointer-events-none absolute inset-x-2 top-2 h-11 rounded-[14px] bg-fg/10"
              >
                <span className="absolute top-3.5 right-4"><AgentCursor agent={{ ...agents[3], color: crewColors[index] }} small tag={false} /></span>
              </motion.span>
            )}
            {open && matches.map((d, i) => {
              const color = crewColors[destinations.indexOf(d)];
              const delay = i * 0.03;
              const className = "relative flex h-11 w-full items-center rounded-[14px] px-4 text-left text-[1.0625rem] font-medium text-fg";
              const shared = { id: `nav-option-${i}`, role: "option", "aria-selected": i === index, tabIndex: -1, onPointerMove: () => setIndex(i), onFocus: () => setIndex(i), onClick: () => void choose(d) } as const;
              const body = (
                <motion.span initial={reduced ? false : { opacity: 0, x: 70, y: -14 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.26, delay, ease: easeApple }} className="relative">
                  {d.copy && copied ? paletteCopy.copied : d.label}
                  {!reduced && (
                    <motion.span aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.12, delay: delay + 0.27 }} style={{ color }} className="absolute -inset-x-1.5 -inset-y-0.5 border-[1.5px] border-current">
                      <span className="absolute -right-5 -bottom-4"><AgentCursor agent={{ ...agents[3], color }} small tag={false} /></span>
                    </motion.span>
                  )}
                </motion.span>
              );
              return d.href ? (
                <a key={d.label} href={d.href} {...(d.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} {...shared} className={className}>{body}</a>
              ) : (
                <button key={d.label} type="button" {...shared} className={className}>{body}</button>
              );
            })}
            {open && matches.length === 0 && <p role="status" className="flex h-11 items-center px-4 text-dim">{paletteCopy.empty}</p>}
          </div>
        </motion.div>
      </div>
    </header>
  );
}

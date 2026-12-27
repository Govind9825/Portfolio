"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";

/** One page, one scroller: the instance and the lock count live at module level. */
let lenis: Lenis | null = null;
let locks = 0;

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      if (reduced.matches) {
        lenis?.destroy();
        lenis = null;
        return;
      }
      if (lenis) return;
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        // The browser still handles the click, so the URL and focus move natively.
        // Section padding clears the navbar.
        anchors: true,
        // Open dialogs keep their own native scrolling while the page is locked.
        prevent: (node) => node.getAttribute("aria-modal") === "true",
      });
      if (locks > 0) lenis.stop();
    };

    sync();
    reduced.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return <>{children}</>;
}

/** Glides the page to `y`. Used by the navbar while its cursor is dragged. */
export function scrollPage(y: number) {
  if (lenis) lenis.scrollTo(y, { lerp: 0.16 });
  else window.scrollTo({ top: y, behavior: "instant" });
}

/** True when the event starts inside something that can scroll on its own within an open dialog. */
function scrollsInDialog(target: EventTarget | null) {
  for (let el = target as HTMLElement | null; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
    if (el.getAttribute("aria-modal") === "true") return false;
  }
  return false;
}
const block = (e: Event) => { if (!scrollsInDialog(e.target)) e.preventDefault(); };
const scrollKeys = new Set([" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"]);
/** Keys scroll the page whenever focus is outside the sheet's scroller, for instance after tabbing past its last control. */
const blockKeys = (e: KeyboardEvent) => {
  const pressing = e.key === " " && (e.target as Element).closest("button");
  if (scrollKeys.has(e.key) && !pressing) block(e);
};

/**
 * Freezes page scroll while `locked` is true. Safe to use from several places at once.
 * The page itself is left alone, so nothing shifts.
 */
export function useLenisLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    if (++locks === 1) {
      lenis?.stop();
      addEventListener("wheel", block, { passive: false });
      addEventListener("touchmove", block, { passive: false });
      addEventListener("keydown", blockKeys);
    }
    return () => {
      if (--locks > 0) return;
      removeEventListener("wheel", block);
      removeEventListener("touchmove", block);
      removeEventListener("keydown", blockKeys);
      lenis?.start();
    };
  }, [locked]);
}

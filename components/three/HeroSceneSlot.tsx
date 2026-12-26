"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { hasWebGL, isLowEnd, isSmallScreen, prefersReducedMotion } from "@/lib/device";
import { StaticFallback } from "./StaticFallback";

// three.js stays out of the main bundle.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

type Mode = { still: boolean; small: boolean };

/**
 * Always paints the static gradient first (SSR, zero layout shift).
 * Mounts the 3D scene after the page is idle, if the device can take it.
 */
export function HeroSceneSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!hasWebGL() || isLowEnd()) return;
    const start = () =>
      setMode({ still: prefersReducedMotion(), small: isSmallScreen() });
    const idle = (cb: () => void) =>
      "requestIdleCallback" in window
        ? window.requestIdleCallback(cb, { timeout: 2500 })
        : globalThis.setTimeout(cb, 1200);
    let handle: number | undefined;
    const go = () => {
      handle = idle(start) as number;
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (handle !== undefined) {
        if ("cancelIdleCallback" in window) window.cancelIdleCallback(handle);
        else globalThis.clearTimeout(handle);
      }
    };
  }, []);

  // Pause rendering when the hero is offscreen or the tab is hidden.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let onScreen = true;
    const update = () => setActive(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        update();
      },
      { rootMargin: "100px" },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Fade the canvas in one frame after mount.
  useEffect(() => {
    if (!mode) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [mode]);

  return (
    <div ref={ref} className="absolute inset-0">
      <StaticFallback />
      {mode && !failed && (
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
        >
          <HeroScene active={active} still={mode.still} small={mode.small} onFail={() => setFailed(true)} />
        </div>
      )}
    </div>
  );
}

"use client";

/** Client-only capability checks. Call inside effects, never during render on the server. */

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

type NavExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

/** Low-end = skip 3D entirely and keep the static gradient. */
export function isLowEnd(): boolean {
  const n = navigator as NavExtras;
  if (n.connection?.saveData) return true;
  if (n.connection?.effectiveType && /(^|-)2g$/.test(n.connection.effectiveType)) return true;
  if (typeof n.deviceMemory === "number" && n.deviceMemory < 4) return true;
  if (typeof n.hardwareConcurrency === "number" && n.hardwareConcurrency < 4) return true;
  return false;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isSmallScreen(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

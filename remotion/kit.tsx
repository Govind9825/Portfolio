import type { ReactNode } from "react";
// The hook-free entry point, so the same frames can be server-rendered as posters.
import { interpolate } from "remotion/no-react";
import { CURSOR_PATH } from "@/components/ui/AgentCursor";

/** Every film is a pure function of time and canvas size, drawn as SVG. */
export type FrameProps = { t: number; W: number; H: number };

export const FPS = 60;
export const C = {
  ink: "#f5f5f7", dim: "#a1a1a6", ground: "#000000", surface: "#161617", surface2: "#232325", line: "#3a3a3d", paper: "#f5f5f7", print: "#1d1d1f", rule: "#c4c4ca",
  planner: "#ff6b86", retriever: "#ffb84d", builder: "#58ddb0", validator: "#6cc3ff",
} as const;

type Ease = (x: number) => number;
export const out: Ease = (x) => 1 - (1 - x) ** 4;
export const inn: Ease = (x) => x ** 3;
export const inOut: Ease = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - 8 * (1 - x) ** 4);
export const soft: Ease = (x) => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2);
export const linear: Ease = (x) => x;

const round = (n: number) => Math.round(n * 100) / 100;
/** 0 to 1 between two moments, in seconds. */
export const prog = (t: number, from: number, to: number, easing: Ease = inOut) =>
  interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
export const mix = (a: number, b: number, k: number) => round(a + (b - a) * k);

export type Pt = { x: number; y: number };
export const mixPt = (a: Pt, b: Pt, k: number): Pt => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });
/** Point on the S-curve drawn by `sCurve`. */
export const onCurve = (a: Pt, b: Pt, k: number, vertical = false): Pt => {
  const u = 1 - k;
  const w1 = 3 * u * u * k, w2 = 3 * u * k * k, w0 = u ** 3, w3 = k ** 3;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  return vertical
    ? { x: round(a.x * (w0 + w1) + b.x * (w2 + w3)), y: round(a.y * w0 + my * (w1 + w2) + b.y * w3) }
    : { x: round(a.x * w0 + mx * (w1 + w2) + b.x * w3), y: round(a.y * (w0 + w1) + b.y * (w2 + w3)) };
};
export const sCurve = (a: Pt, b: Pt, vertical = false) => {
  const mx = round((a.x + b.x) / 2), my = round((a.y + b.y) / 2);
  return vertical ? `M${a.x} ${a.y}C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}` : `M${a.x} ${a.y}C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
};

export function Stage({ W, H, children }: { W: number; H: number; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" aria-hidden="true" focusable="false" style={{ display: "block", background: C.ground, fontFamily: "var(--font-text), system-ui, sans-serif" }}>
      {children}
    </svg>
  );
}

type TxtProps = { x: number; y: number; size: number; children: ReactNode; fill?: string; weight?: number; anchor?: "start" | "middle" | "end"; tabular?: boolean };
export function Txt({ x, y, size, children, fill = C.ink, weight = 600, anchor = "start", tabular }: TxtProps) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={size > 90 ? 500 : weight} fill={fill} textAnchor={anchor} style={{ fontFamily: size > 90 ? "var(--font-serif), Georgia, serif" : undefined, letterSpacing: round(size * (size > 90 ? -0.03 : -0.015)), fontVariantNumeric: tabular ? "tabular-nums" : undefined }}>
      {children}
    </text>
  );
}

/** A line of type that rises out of an invisible slot and leaves through its top. `inK` and `outK` run 0 to 1. */
export function Rise({ inK, outK = 0, w, ...text }: TxtProps & { inK: number; outK?: number; w: number }) {
  if (inK <= 0 || outK >= 1) return null;
  const h = text.size * 1.24;
  const x0 = text.anchor === "middle" ? text.x - w / 2 : text.anchor === "end" ? text.x - w : text.x - text.size * 0.06;
  // A nested svg clips its own box, so no clipPath ids are needed.
  return (
    <svg x={round(x0)} y={round(text.y - text.size * 0.94)} width={w} height={round(h)} overflow="hidden">
      <Txt {...text} x={round(text.x - x0)} y={round(text.size * 0.94 + (1 - inK) * h - outK * h)} />
    </svg>
  );
}

/** The worker in every film. `at` is the tip of the arrow. */
export function Cursor({ at, color, size = 1, show = 1 }: { at: Pt; color: string; size?: number; show?: number }) {
  if (show <= 0) return null;
  return (
    <path
      d={CURSOR_PATH} fill={color} stroke="#fff" strokeWidth={1.5} strokeLinejoin="round"
      transform={`translate(${round(at.x)} ${round(at.y)}) scale(${round(size * 2.9 * show)}) translate(-2.6 -2.6)`}
    />
  );
}

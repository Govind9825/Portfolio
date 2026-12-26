import type { CSSProperties } from "react";
import styles from "../work.module.css";

export type VisualProps = { play: boolean };

/** Agent role colours, darkened so lines and small shapes hold up on white. */
export const role = { planner: "#c92f50", retriever: "#a86200", builder: "#0a7d58", validator: "#1a72b2" };

const POINTER = "M0 0V17.2L4.5 13.2L7.5 20.2L10.8 18.8L7.9 12H13.8Z";

/** Classic pointer. (x, y) is the tip. `from` is where it travels from when the artwork plays. */
export function Pointer({ x, y, color, edge = "#fff", play = false, from, delay = 0, duration = 900 }: { x: number; y: number; color: string; edge?: string; play?: boolean; from?: [number, number]; delay?: number; duration?: number }) {
  const motion = play && from ? ({ "--dx": `${from[0]}px`, "--dy": `${from[1]}px`, "--delay": `${delay}ms`, "--dur": `${duration}ms` } as CSSProperties) : undefined;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={motion && styles.glide} style={motion}>
        <path d={POINTER} fill={color} stroke={edge} strokeWidth={1.5} strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** A short dash of light travelling once along a line. */
export function Pulse({ d, color, play, delay = 0, duration = 800 }: { d: string; color: string; play: boolean; delay?: number; duration?: number }) {
  if (!play) return null;
  return <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" className={styles.pulse} style={{ "--delay": `${delay}ms`, "--dur": `${duration}ms` } as CSSProperties} />;
}

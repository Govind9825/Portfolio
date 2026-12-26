import type { CSSProperties } from "react";
import { workArt } from "@/content/work";
import styles from "../work.module.css";
import type { VisualProps } from "./shared";

const t = workArt.latency;
// Seconds. The bars, the ticks and the playback all use the same scale.
const LOW = 8, HIGH = 14, NOW = 1.2;
const pct = (s: number) => `${(s / HIGH) * 100}%`;

const race = (play: boolean, seconds: number) => ({
  className: play ? styles.race : undefined,
  style: { "--dur": `${seconds}s` } as CSSProperties,
});

export function Latency({ play }: VisualProps) {
  const before = race(play, HIGH);
  const after = race(play, NOW);
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-4"><span className="text-dim">{t.before}</span><span className="font-medium tabular-nums">{t.beforeValue}</span></div>
      <div className="relative h-12 overflow-hidden rounded-xl bg-surface-2">
        <div {...before} className={`absolute inset-0 ${before.className ?? ""}`}>
          <div className="absolute inset-y-0 left-0 bg-[#8a8a92]" style={{ width: pct(LOW) }} />
          {/* The range: some requests ended at 8 s, some at 14 s. */}
          <div className="absolute inset-y-0 right-0" style={{ left: pct(LOW), background: "repeating-linear-gradient(115deg, #8a8a92 0 1.5px, transparent 1.5px 8px)" }} />
        </div>
      </div>

      <div className="mb-3 mt-8 text-dim">{t.after}</div>
      <div className="flex items-center gap-4">
        <div className="relative h-12 shrink-0 overflow-hidden rounded-[10px] bg-surface-2" style={{ width: pct(NOW) }}>
          <div {...after} className={`absolute inset-0 bg-accent ${after.className ?? ""}`} />
        </div>
        <span className="text-[1.75rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-accent">{t.afterValue}</span>
      </div>

      <div className="relative mt-6 h-2.5">
        {Array.from({ length: HIGH + 1 }, (_, s) => (
          <span key={s} className={`absolute top-0 w-px ${s === 0 || s === HIGH ? "h-2.5 bg-dim" : "h-1.5 bg-dim/50"}`} style={{ left: s === HIGH ? "calc(100% - 1px)" : pct(s) }} />
        ))}
      </div>
      <div className="mt-2 flex justify-between gap-3 text-[0.8125rem] text-dim"><span>{t.start}</span><span className="text-center">{play ? t.playing : t.note}</span><span>{t.end}</span></div>
    </div>
  );
}

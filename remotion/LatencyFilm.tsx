import { latencyText as T } from "@/content/systems";
import { C, Cursor, inn, inOut, linear, mix, mixPt, onCurve, out, prog, Rise, sCurve, soft, Stage, Txt, type FrameProps, type Pt } from "./kit";

export const LATENCY_SECONDS = 13;
const TOKENS = Array.from({ length: 9 }, (_, i) => i);

// Six stops before. Stops 2, 3 and 4 fall away; 1 becomes the orchestrator, and retrieval docks between it and the model.
const STOPS = [T.client, T.router, T.router, T.wrapper, T.wrapper, T.model];
const FALLS = [2, 3, 4];

function Pill({ at, label, w, h, size, lit = 0, tilt = 0 }: { at: Pt; label: string; w: number; h: number; size: number; lit?: number; tilt?: number }) {
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${tilt})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={lit > 0.5 ? C.ink : C.surface} stroke={lit > 0.5 ? C.ink : C.line} strokeWidth={3} />
      <Txt x={0} y={size * 0.35} size={size} weight={500} anchor="middle" fill={lit > 0.5 ? C.print : C.ink}>{label}</Txt>
    </g>
  );
}

export function LatencyFrame({ t, W, H }: FrameProps) {
  const P = H > W;
  const m = P ? 72 : 150;
  const size = P ? 42 : 38;
  const h = P ? 96 : 92;
  const wide = (s: string) => Math.round(s.length * size * 0.54 + h * 0.85);

  // The path: a zigzag that pulls taut, then slackens again for the loop.
  const straight = prog(t, 5.5, 6.7) * (1 - prog(t, 11.7, 12.8));
  const zig: Pt[] = P
    ? [{ x: 181, y: 560 }, { x: 800, y: 660 }, { x: 260, y: 800 }, { x: 800, y: 940 }, { x: 260, y: 1080 }, { x: 800, y: 1230 }]
    : [{ x: 251, y: 660 }, { x: 545, y: 520 }, { x: 830, y: 860 }, { x: 1115, y: 520 }, { x: 1400, y: 860 }, { x: 1680, y: 660 }];
  const taut: Pt[] = P
    ? [560, 770, 875, 980, 1085, 1190].map((y) => ({ x: 700, y }))
    : [251, 700, 930, 1190, 1430, 1680].map((x) => ({ x, y: 660 }));
  const pts = zig.map((a, i) => mixPt(a, taut[i], straight));
  const seg = (k: number): Pt => {
    const i = Math.min(4, Math.floor(k));
    return onCurve(pts[i], pts[i + 1], Math.min(1, k - i), P);
  };

  // The arrow holds the request by its lower edge, clear of the labels.
  const hold = (p: Pt): Pt => ({ x: p.x + 46, y: p.y + h * 0.3 });

  // Before: the request pauses at every hop. The timer is sped up here, and runs in real time after the fix.
  let trip = 0;
  for (let i = 0; i < 5; i++) trip += prog(t, 0.7 + i * 0.78, 1.25 + i * 0.78);
  const fast = prog(t, 7.4, 8.2);
  const after = t >= 7 && t < 11.6;
  const at = after ? fast * 5 : trip;
  const wipe = prog(t, 5, 5.6);

  const slow = T.from * prog(t, 0.5, 4.6, linear);
  const seconds = t < 5.4 ? slow : t < 7.4 ? mix(T.from, 0, prog(t, 5.5, 6.7)) : t < 11.7 ? T.to * prog(t, 7.4, 8.6, linear) : mix(T.to, 0, prog(t, 11.7, 12.5));

  const isAfter = prog(t, 5.9, 6.5) * (1 - prog(t, 11.8, 12.3));
  const timerY = P ? 380 : 356, timerSize = P ? 300 : 270;
  const stream = prog(t, 8.1, 9.7, linear);
  const answerOut = prog(t, 11, 11.6);
  const barW = P ? [380, 340, 220] : [560, 500, 320];
  const answer: Pt = P ? { x: m, y: 660 } : { x: m, y: 790 };

  return (
    <Stage W={W} H={H}>
      <Rise w={P ? W : 900} x={m} y={P ? 120 : 112} size={P ? 60 : 56} fill={C.dim} weight={500} inK={t < 5.9 ? 1 : prog(t, 12.1, 12.7, out)} outK={t < 6.2 ? prog(t, 5.5, 5.9) : 0}>{T.before}</Rise>
      <Rise w={P ? W : 900} x={m} y={P ? 120 : 112} size={P ? 60 : 56} fill={C.dim} weight={500} inK={prog(t, 5.9, 6.6, out)} outK={prog(t, 11.7, 12.1)}>{T.after}</Rise>
      <Txt x={m - 12} y={timerY} size={timerSize} tabular>{seconds.toFixed(1)}s</Txt>
      <Rise w={P ? 700 : 800} anchor="end" x={W - m} y={P ? 120 : 112} size={P ? 60 : 56} weight={500} inK={prog(t, 8.7, 9.4, out)} outK={prog(t, 11.1, 11.6)}>{T.gain}</Rise>

      {/* The path, then the part of it already travelled. */}
      {pts.slice(0, 5).map((a, i) => <path key={i} d={sCurve(a, pts[i + 1], P)} fill="none" stroke={C.line} strokeWidth={P ? 7 : 6} strokeLinecap="round" />)}
      {(t < 5.6 || after) && pts.slice(0, 5).map((a, i) => {
        const k = Math.max(0, Math.min(1, at - i));
        const fade = t < 5.6 ? 1 - wipe : 1 - answerOut;
        return k > 0 && fade > 0 ? <path key={i} d={sCurve(a, pts[i + 1], P)} pathLength={1} strokeDasharray={`${mix(0, 1, k)} 2`} fill="none" stroke={C.ink} strokeOpacity={fade} strokeWidth={P ? 7 : 6} /> : null;
      })}

      {/* Tokens run back along the straight path. */}
      {t > 8 && t < 10.4 && TOKENS.map((i) => {
        const k = prog(t, 8.1 + i * 0.17, 8.8 + i * 0.17, soft);
        if (k <= 0 || k >= 1) return null;
        const p = seg((1 - k) * 5);
        return <rect key={i} x={p.x - (P ? 9 : 22)} y={p.y - (P ? 22 : 9)} width={P ? 18 : 44} height={P ? 44 : 18} rx={9} fill={C.builder} />;
      })}

      {/* Hops that were never needed fall out of frame, and drop back in for the loop. */}
      {FALLS.map((i, n) => {
        const fall = prog(t, 5.4 + n * 0.14, 6.3 + n * 0.14, inn);
        const land = prog(t, 11.9 + n * 0.12, 12.7 + n * 0.12, out);
        if (fall >= 1 && land <= 0) return null;
        const y = t < 9 ? zig[i].y + fall * (H * 0.85) : P ? zig[i].y : mix(-200, zig[i].y, land);
        const x = t < 9 || !P ? zig[i].x : mix(zig[i].x < W / 2 ? -200 : W + 200, zig[i].x, land);
        return <Pill key={i} at={{ x, y }} label={STOPS[i]} w={wide(STOPS[i])} h={h} size={size} tilt={t < 9 ? fall * (n % 2 ? -16 : 14) : 0} lit={t < 5 && trip >= i - 0.12 && trip < i + 0.3 ? 1 : 0} />;
      })}

      {[0, 1, 5].map((i) => {
        const orchestrator = i === 1 ? isAfter : 0;
        const label = orchestrator > 0.5 ? T.orchestrator : STOPS[i];
        const w = i === 1 ? mix(wide(T.router), wide(T.orchestrator), isAfter) : wide(STOPS[i]);
        const near = at > 0.02 && at >= i - 0.12 && at < i + 0.35;
        const lit = (t < 5 && i > 0 && near) || (after && i > 0 && near && t < 9.6);
        return <Pill key={i} at={pts[i]} label={label} w={w} h={h} size={size} lit={lit ? 1 : 0} />;
      })}
      {(() => {
        const dock = prog(t, 6.2, 7, out) * (1 - prog(t, 11.5, 12.1, inn));
        if (dock <= 0) return null;
        const p = P ? { x: mix(W + 300, taut[3].x, dock), y: taut[3].y } : { x: taut[3].x, y: mix(-120, taut[3].y, dock) };
        return <Pill at={p} label={T.retrieval} w={wide(T.retrieval)} h={h} size={size} lit={after && at > 2.7 && at < 3.4 ? 1 : 0} />;
      })()}

      {/* The answer, written as the tokens land. */}
      {barW.map((w, i) => {
        const k = Math.max(0, Math.min(1, stream * 3 - i));
        return k > 0 && answerOut < 1 ? <rect key={i} x={answer.x} y={answer.y + i * (P ? 52 : 48)} width={mix(0, w, k) * (1 - answerOut)} height={P ? 22 : 20} rx={11} fill={C.ink} /> : null;
      })}

      {t < 5.4 && <Cursor at={mixPt({ x: -160, y: pts[0].y + 200 }, hold(seg(trip)), prog(t, 0.1, 0.7, out))} color={C.planner} size={P ? 1.6 : 1.5} show={1 - prog(t, 4.9, 5.3, inOut)} />}
      {t > 6.6 && t < 8.7 && <Cursor at={mixPt({ x: -160, y: pts[0].y + 200 }, hold(seg(fast * 5)), prog(t, 6.7, 7.35, out))} color={C.planner} size={P ? 1.6 : 1.5} show={1 - prog(t, 8.3, 8.6, inOut)} />}
    </Stage>
  );
}

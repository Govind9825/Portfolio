import { pipelineText as T, type FactState } from "@/content/systems";
import { C, Cursor, inOut, inn, mix, mixPt, onCurve, out, prog, Rise, Stage, Txt, type FrameProps, type Pt } from "./kit";

export const PIPELINE_SECONDS = 15;
/** The camera rests on each stage for this long, travel included. */
export const STAGE_SECONDS = 3;
/** The moment in each stage when its picture is complete. */
export const STAGE_SETTLED = [1.1, 4.3, 7.6, 10.3, 13.8];
const TRAVEL = 0.95;
const BARS = [0, 1];
/** Measured widths of the two cited quotes in Hanken Grotesk 500, in ems, so the highlighter ends where the words do. */
const QUOTE_EM = [12.87, 13.92];

function State({ state, x, y, size, k }: { state: FactState; x: number; y: number; size: number; k: number }) {
  const r = size * 0.3;
  const given = state === "Offered";
  return (
    <g>
      <circle cx={x + r} cy={y - size * 0.34} r={Math.max(0, r * k - (given ? 0 : 2))} fill={given ? C.validator : "none"} stroke={given ? "none" : state === "Not stated" ? C.ink : C.dim} strokeWidth={4} strokeDasharray={state === "Not read" ? "7 7" : undefined} />
      <Rise w={size * 7} x={x + r * 2 + size * 0.4} y={y} size={size} weight={500} fill={given ? C.ink : C.dim} inK={k}>{state}</Rise>
    </g>
  );
}

export function PipelineFrame({ t, W, H }: FrameProps) {
  const P = H > W;
  const m = P ? 72 : 150;
  const full = W - m * 2;
  const midY = P ? 850 : 690;
  const text = P ? 50 : 50;
  const cur = P ? 1.6 : 1.5;

  let cam = 0;
  for (let i = 1; i <= 5; i++) cam += prog(t, i * STAGE_SECONDS - TRAVEL, i * STAGE_SECONDS);
  const sx = (stage: number) => mix(0, W, stage - cam);
  // The document rides with the camera until it is served; then the camera leaves it behind.
  const ride = Math.max(0, cam - 4) * W;
  const cx = W / 2 - ride;

  // Crawl wraps round the loop, so its arrivals start while the camera is still travelling.
  const tc = t > 13 ? t - PIPELINE_SECONDS : t;
  const crawlX = t > 13 ? sx(5) + W / 2 : cx;
  const paperW = P ? 400 : 330, paperH = P ? 520 : 430;

  const split = prog(t, 3, 3.9, out);
  const read = prog(t, 5.2, 6.1);
  const rows = prog(t, 8.2, 9.1);
  const pick = prog(t, 12.7, 13.3);

  const blockW = mix(mix(paperW, P ? 520 : 460, split), full, read);
  const baseH = mix(mix(paperH / 4, P ? 128 : 104, split), P ? 132 : 108, read);
  const gap = mix(0, P ? 26 : 20, split) * (1 - rows * 0.999);
  const swell = P ? 110 : 90;
  const hOf = (i: number) => baseH + (i === 1 ? swell * pick : -(swell / 3) * pick);
  const total = [0, 1, 2, 3].reduce((s, i) => s + hOf(i), 0) + gap * 3;
  const shift = P ? 0 : mix(0, -90, split) * (1 - read);
  const left = cx - blockW / 2 + (P ? mix(0, -140, split) * (1 - read) : shift);
  const topOf = (i: number) => midY - total / 2 + [0, 1, 2, 3].slice(0, i).reduce((s, j) => s + hOf(j) + gap, 0);

  const highlight = (i: number) => prog(t, 6.3 + i * 0.55, 6.9 + i * 0.55);
  const readerAt = (): Pt => {
    const second = prog(t, 6.9, 7);
    const k = t < 6.88 ? highlight(0) : highlight(1);
    const y = mix(topOf(0) + baseH * 0.7, topOf(1) + baseH * 0.7, second);
    return { x: mix(left + 44, left + 44 + QUOTE_EM[t < 6.88 ? 0 : 1] * text, k), y };
  };

  const drawSheet = (x: number, y: number, key: string | number) => (
    <g key={key} transform={`translate(${x - paperW / 2} ${y - paperH / 2})`}>
      <rect width={paperW} height={paperH} fill={C.paper} stroke={C.rule} strokeWidth={2} />
      {[0, 1, 2, 3].map((i) => BARS.map((b) => <rect key={`${i}${b}`} x={36} y={(i + 0.28 + b * 0.32) * (paperH / 4)} width={(paperW - 72) * (b ? 0.62 : 1)} height={12} rx={6} fill={C.rule} />))}
    </g>
  );

  return (
    <Stage W={W} H={H}>
      {/* One path through all five stages. */}
      <rect x={0} y={midY - 3} width={W} height={6} fill={C.line} />
      <rect x={0} y={midY - 3} width={W / 2} height={6} fill={C.ink} />

      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = sx(i);
        if (x <= -W || x >= W) return null;
        const s = T.stages[i % 5];
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            <Txt x={m - 8} y={P ? 260 : 220} size={P ? 200 : 190}>{s.name}</Txt>
            <Txt x={m} y={P ? 352 : 308} size={P ? 50 : 50} weight={500} fill={C.dim}>{s.detail}</Txt>
          </g>
        );
      })}

      {/* 1. Three crawlers bring documents in at once. */}
      {(t < 3 || t > 13) && [0, 1, 2].map((i) => {
        const land = prog(tc, -0.9 + i * 0.3, 0.5 + i * 0.35, out);
        if (land <= 0) return null;
        const tidy = prog(tc, 1.3, 1.9);
        const rest: Pt = { x: crawlX + mix((i - 1) * (P ? 190 : 330), 0, tidy), y: midY };
        const at = onCurve({ x: crawlX + (i - 1) * W * 0.5, y: H + 420 }, rest, land, true);
        const leave = prog(tc, 1.2 + i * 0.06, 1.9 + i * 0.06, inn);
        return (
          <g key={i}>
            {drawSheet(at.x, at.y, "s")}
            <Cursor at={{ x: at.x + paperW * 0.3, y: at.y + paperH * 0.32 + leave * H * 0.7 }} color={C.retriever} size={cur} show={leave < 1 ? 1 : 0} />
          </g>
        );
      })}

      {/* 2 to 5. The same sheet, cut into sections, read, typed and served. */}
      {t >= 3 && cam < 4.995 && T.rows.map((row, i) => {
        const y = topOf(i), rowH = hOf(i);
        const unread = row.state === "Not read";
        const dark = prog(t, 8.35 + i * 0.09, 8.95 + i * 0.09);
        const chosen = i === 1 ? pick : 0;
        const typeIn = prog(t, 8.7 + i * 0.12, 9.4 + i * 0.12, out);
        const quoteIn = prog(t, 5.8 + i * 0.1, 6.5 + i * 0.1, out), quoteOut = prog(t, 8 + i * 0.09, 8.45 + i * 0.09);
        const base = y + (i === 1 ? mix(rowH, baseH, pick) : rowH) / 2 + text * 0.35;
        const dimmed = i === 1 ? 1 : 1 - 0.55 * pick;
        const hl = row.cited ? highlight(i) * Math.max(0, 1 - quoteOut * 1.6) : 0;
        return (
          <g key={row.section} opacity={dimmed}>
            <rect x={left} y={y} width={blockW} height={rowH + (gap < 0.5 ? 0.5 : 0)} fill={C.ground} />
            {dark < 1 && <rect x={left} y={y + rowH * dark} width={blockW} height={rowH * (1 - dark) + (gap < 0.5 ? 0.5 : 0)} rx={mix(0, 18, split * (1 - dark))} fill={unread && read > 0.5 ? C.surface2 : C.paper} />}
            {chosen > 0 && <rect x={left} y={y} width={blockW * chosen} height={rowH} rx={22} fill={C.surface2} />}
            {dark > 0.9 && i < 3 && <rect x={left} y={y + rowH - 1.5} width={blockW} height={3} fill={C.line} fillOpacity={1 - pick} />}
            {(unread ? dark < 0.02 : read < 0.6) && BARS.map((b) => (
              <rect key={b} x={left + 36} y={y + (0.28 + b * 0.32) * rowH} width={(Math.min(blockW, paperW + 120) - 72) * (b ? 0.62 : 1)} height={12} rx={6} fill={unread && read > 0.5 ? C.line : C.rule} fillOpacity={unread ? 1 : 1 - prog(t, 5.2, 5.7)} />
            ))}
            <Rise w={P ? 420 : 520} x={left + blockW + (P ? 32 : 44)} y={y + rowH / 2 + text * 0.35} size={text} weight={500} inK={prog(t, 3.4 + i * 0.12, 4.1 + i * 0.12, out)} outK={prog(t, 4.9, 5.3)}>{row.section}</Rise>
            {row.quote && hl > 0 && <rect x={left + 40} y={base - text * 0.86} width={(QUOTE_EM[i] * text + 8) * hl} height={text * 1.18} rx={8} fill={C.planner} fillOpacity={0.45} />}
            {row.quote && <Rise w={full} x={left + 44} y={base} size={text} weight={500} fill={C.print} inK={quoteIn} outK={quoteOut}>{row.quote}</Rise>}
            <Rise w={full * 0.6} x={left + (P ? 28 : 36)} y={base} size={text + 4} inK={typeIn}>{row.attribute}</Rise>
            {typeIn > 0 && <State state={row.state} x={left + blockW - (P ? 330 : 360)} y={base} size={text} k={prog(t, 9.1 + i * 0.18, 9.7 + i * 0.18, out)} />}
            {i === 1 && row.quote && <Rise w={full} x={left + (P ? 28 : 36)} y={base + (P ? 104 : 84)} size={P ? 46 : 46} weight={500} fill={C.dim} inK={prog(t, 13, 13.6, out)}>{row.quote}</Rise>}
          </g>
        );
      })}

      {/* The planner leads the document from stage to stage. */}
      {t > 1.5 && t < 11.9 && (
        <Cursor
          at={mixPt({ x: W + 60, y: H * 0.92 }, { x: Math.min(left + blockW - 14, W * 0.82), y: midY + total / 2 - 24 }, prog(t, 1.5, 2.2, out) * (1 - prog(t, 5.2, 5.9)) + prog(t, 7.7, 8.2, out) * (1 - prog(t, 9.2, 9.8)) + prog(t, 10.6, 11.1, out) * (1 - prog(t, 11.95, 12, inOut)))}
          color={C.planner} size={cur}
        />
      )}
      {t > 5.8 && t < 8.3 && <Cursor at={mixPt({ x: -160, y: H }, readerAt(), prog(t, 5.8, 6.3, out) * (1 - prog(t, 7.7, 8.3)))} color={C.builder} size={cur} />}
      {t > 12 && t < 14.99 && <Cursor at={mixPt({ x: W + 60, y: H * 0.95 }, { x: left + blockW * (P ? 0.84 : 0.6), y: topOf(1) + mix(baseH * 0.62, baseH + swell * (P ? 0.35 : 0), pick) }, prog(t, 12.05, 12.7, out))} color={C.validator} size={cur} />}
    </Stage>
  );
}

import { reelText as T } from "@/content/systems";
import { C, Cursor, inOut, inn, mix, mixPt, onCurve, out, prog, Rise, sCurve, soft, Stage, Txt, type FrameProps, type Pt } from "./kit";

export const SHOWREEL_SECONDS = 20;
const SHEETS = [0, 1, 2, 3, 4];
const ROWS = [0, 1, 2, 3, 4];
const ITEMS = [0, 1, 2, 3, 4, 5, 6];
const FAILS = 4;

/** Stacks lines on portrait, joins them on landscape. */
const lines = (parts: string[], stack: boolean) => (stack ? parts : [parts.join(" ")]);

/**
 * One bar runs through the whole film: a duration, then a sheet of paper, then a
 * score, then the root of a graph, then the rule under a name, then the duration again.
 */
export function ShowreelFrame({ t, W, H }: FrameProps) {
  const P = H > W;
  const m = P ? 72 : 150;
  const full = W - m * 2;
  const thick = P ? 14 : 12;
  const big = P ? 218 : 212;

  const barY = P ? 820 : 640;
  const headY = barY - (P ? 130 : 120);
  const topY = P ? 250 : 270;
  const cur = P ? 1.35 : 1.3;

  // 1. Time. The bar is to scale: 14 seconds wide, then 1.2.
  const ratio = 1.2 / 14;
  const push = prog(t, 1.2, 2.6);
  const open = prog(t, 2.6, 3.5, out);
  const timeOut = prog(t, 4.6, 5.3);

  const before = lines(T.before, P), after = lines(T.after, P);
  const block = (rows: string[], y: number, i: number, size: number) => y - (rows.length - 1 - i) * size * 0.96;
  const pushX = mix(m + full, m + full * ratio, push);

  // 2. Paper into a grid.
  const gap = P ? 14 : 18;
  const colW = (full - gap * 4) / 5;
  const sheetW = P ? 132 : 170, sheetH = P ? 180 : 230;
  const gridTop = P ? 560 : 460, gridH = P ? 560 : 440;
  const midY = gridTop + gridH / 2;
  const toGrid = prog(t, 7.4, 8.4);
  const cells = prog(t, 7.9, 8.7);
  const flat = prog(t, 9.6, 10.5);
  const scoreY = P ? 800 : 700;

  // 3. Score.
  const track = prog(t, 10.4, 10.9, out);
  const lift = prog(t, 11.3, 12.5);
  const scoreOut = prog(t, 13.2, 13.9);
  const score = Math.round(mix(T.accuracy.from, T.accuracy.to, lift));
  const scoreW = full * (mix(100, T.accuracy.from, prog(t, 10.5, 11, out)) + (T.accuracy.to - T.accuracy.from) * lift) / 100;

  // 4. Fan-out.
  const root: Pt = P ? { x: m + 14, y: 820 } : { x: m, y: 686 };
  const itemW = P ? 400 : 420, itemH = P ? 58 : 46;
  const itemAt = (i: number): Pt => (P ? { x: 520, y: 520 + i * 100 } : { x: 1250, y: 440 + i * 82 });
  const gather = prog(t, 16.9, 17.8);
  const nameY = P ? barY - 130 : barY - 110;
  const nameOut = prog(t, 18.75, 19.35);
  const checkedOut = prog(t, 16.7, 17.4);

  const drawBar = () => {
    if (t < 4.7) return <rect x={m} y={barY} width={mix(full, full * ratio, push)} height={thick} rx={thick / 2} fill={C.ink} />;
    if (t >= 10.5 && t < 14.2) {
      const k = prog(t, 13.3, 14.2);
      const w = mix(scoreW, thick * 1.8, k);
      return <rect x={mix(m, root.x - thick * 0.9, k)} y={mix(scoreY, root.y - thick * 0.9, k)} width={w} height={mix(thick, thick * 1.8, k)} rx={mix(thick / 2, thick, k)} fill={C.ink} />;
    }
    if (t >= 14.2 && t < 17) return <circle cx={root.x} cy={root.y} r={thick * 0.9} fill={C.ink} />;
    if (t >= 17.75) return <rect x={m} y={barY} width={full} height={thick} rx={thick / 2} fill={C.ink} />;
    return null;
  };

  return (
    <Stage W={W} H={H}>
      {/* 1 */}
      {t < 2.6 && (
        <g transform={`translate(${m} 0) scale(${mix(1, ratio, push)} 1)`}>
          {before.map((s, i) => <Txt key={s} x={0} y={block(before, headY, i, big)} size={big}>{s}</Txt>)}
        </g>
      )}
      {t >= 2.6 && t < 5.4 && (
        <g transform={`translate(${m} 0) scale(${mix(ratio * 1.6, 1, open)} 1)`}>
          {after.map((s, i) => <Rise key={s} w={W} x={0} y={block(after, headY, i, big)} size={big} inK={1} outK={timeOut}>{s}</Rise>)}
        </g>
      )}
      {t > 19 && before.map((s, i) => <Rise key={s} w={W} x={m} y={block(before, headY, i, big)} size={big} inK={prog(t, 19.05 + i * 0.08, 19.85 + i * 0.08, out)}>{s}</Rise>)}

      {/* 2 */}
      {t >= 4.7 && t < 10.5 && SHEETS.map((c) => {
        const cx = m + c * (colW + gap) + colW / 2;
        const start = 5.1 + c * 0.28;
        const land = c === 0 ? 1 : prog(t, start, start + 1.1, out);
        const grow = c === 0 ? prog(t, 4.7, 5.6) : 1;
        const from: Pt = { x: W + 260, y: midY - 260 };
        const at = c === 0 ? { x: cx, y: midY } : onCurve(from, { x: cx, y: midY }, land);
        const w0 = c === 0 ? mix(full * ratio, sheetW, grow) : sheetW;
        const h0 = c === 0 ? mix(thick, sheetH, grow) : sheetH;
        const x0 = c === 0 ? mix(m + (full * ratio) / 2, cx, grow) : at.x;
        const y0 = c === 0 ? mix(barY + thick / 2, midY, grow) : at.y;
        const cw = mix(w0, mix(colW, colW + gap + 1, flat), toGrid);
        const total = mix(mix(h0, gridH, toGrid), thick, flat);
        const y = mix(y0, scoreY + thick / 2, flat) - total / 2;
        const rowGap = gap * cells * (1 - flat);
        const rowH = (total - rowGap * 4) / 5;
        const drop = prog(t, start + 1.05, start + 1.7, inn);
        return (
          <g key={c}>
            {rowGap < 0.5 && flat === 0 ? <rect x={x0 - cw / 2} y={y} width={cw} height={total} fill={C.paper} /> : ROWS.map((r) => {
              const kind = (c * 2 + r * 3) % 5;
              const k = prog(t, 7.9 + (c + r) * 0.05, 8.5 + (c + r) * 0.05, soft) * (1 - flat);
              const tone = kind < 3 ? 1 : kind === 3 ? mix(1, 0.3, k) : mix(1, 0.12, k);
              return <rect key={r} x={x0 - cw / 2} y={y + r * (rowH + rowGap)} width={cw} height={rowH + (rowGap < 0.5 ? 0.6 : 0)} rx={mix(0, 10, Math.min(1, cells) * (1 - flat))} fill={C.paper} fillOpacity={tone} />;
            })}
            {grow > 0.9 && toGrid < 0.6 && ROWS.map((r) => (
              <rect key={r} x={x0 - sheetW / 2 + 22} y={y0 - sheetH / 2 + 30 + r * (sheetH / 6.2)} width={(sheetW - 44) * (r === 4 ? 0.55 : r === 0 ? 0.7 : 1)} height={P ? 9 : 10} rx={5} fill={C.rule} fillOpacity={1 - prog(t, 7.2, 7.6)} />
            ))}
            {c > 0 && <Cursor at={{ x: at.x + sheetW * 0.28, y: at.y + sheetH * 0.3 + drop * H * 0.8 }} color={C.retriever} size={cur} show={t > start && drop < 1 ? 1 : 0} />}
          </g>
        );
      })}
      <Rise w={W} x={m} y={topY} size={P ? 176 : big} inK={prog(t, 5.1, 5.9, out)} outK={prog(t, 7.5, 8.1)}>{T.filings[0]}</Rise>
      <Rise w={W} x={m} y={topY} size={P ? 176 : big} inK={prog(t, 7.8, 8.6, out)} outK={prog(t, 9.6, 10.2)}>{T.facts[0]}</Rise>

      {/* 3 */}
      {track > 0 && t < 14 && <rect x={m} y={scoreY} width={mix(full, 0, prog(t, 13.3, 13.9))} height={thick} rx={thick / 2} fill={C.line} />}
      <Rise w={W} x={m - (P ? 14 : 18)} y={scoreY - (P ? 90 : 90)} size={P ? 420 : 460} inK={prog(t, 10.3, 11.1, out)} outK={scoreOut} tabular>{score}%</Rise>
      {lines(T.accuracy.label, P).map((s, i) => (
        <Rise key={s} w={W} x={m} y={scoreY + (P ? 110 : 110) + i * 66} size={P ? 54 : 52} weight={500} fill={C.dim} inK={prog(t, 10.7 + i * 0.08, 11.4 + i * 0.08, out)} outK={scoreOut}>{s}</Rise>
      ))}

      {/* 4 */}
      {lines(T.checked, P).map((s, i) => (
        <Rise key={s} w={W} x={m} y={(P ? 210 : 250) + i * 136} size={P ? 138 : 142} inK={prog(t, 13.7 + i * 0.08, 14.5 + i * 0.08, out)} outK={checkedOut}>{s}</Rise>
      ))}
      {t >= 14 && t < 17.8 && ITEMS.map((i) => {
        const end = itemAt(i);
        const go = prog(t, 14.1 + i * 0.06, 14.9 + i * 0.06);
        const fail = i === FAILS;
        const ret = fail ? prog(t, 15.5, 16) : 0;
        const again = fail ? prog(t, 16, 16.5) : 0;
        const reach = fail && t >= 15.5 ? (t < 16 ? 1 - ret : again) : go;
        const tip = onCurve(root, end, reach);
        const mark = fail ? (t < 15.5 ? prog(t, 15, 15.3, out) : prog(t, 16.5, 16.8, out)) : prog(t, 15 + i * 0.05, 15.3 + i * 0.05, out);
        const bad = fail && t < 16.5;
        const quiet = fail ? 1 : 1 - 0.68 * prog(t, 15.4, 15.7, soft) * (1 - prog(t, 16.4, 16.7, soft));
        const body = prog(t, 14.65 + i * 0.06, 15.05 + i * 0.06, out);
        const box = { x: mix(end.x, m, gather), y: mix(end.y - itemH / 2, barY, gather), w: mix(itemW * body, full, gather), h: mix(itemH, thick, gather) };
        const my = end.y, mx = end.x + itemW + (P ? 52 : 50), r = P ? 28 : 23;
        return (
          <g key={i} opacity={quiet}>
            <path d={sCurve(root, end)} pathLength={1} strokeDasharray={`${mix(0, 1, go) * (1 - prog(t, 16.8, 17.3))} 2`} fill="none" stroke={bad && t > 15 ? C.planner : C.line} strokeWidth={P ? 5 : 4} />
            <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.h / 2} fill={C.ink} />
            {gather < 0.1 && mark > 0 && (
              <g transform={`translate(${mx} ${my}) scale(${mix(0, 1, mark * (1 - gather * 10))})`}>
                <circle r={r} fill={bad ? C.planner : C.validator} />
                <path d={bad ? "M-8 -8L8 8M8 -8L-8 8" : "M-10 1L-3 8L10 -7"} fill="none" stroke={C.ground} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            <Cursor at={tip} color={C.planner} size={P ? 1.05 : 0.95} show={go > 0.01 && t < 15.5 ? 1 - prog(t, 15, 15.3) * (fail ? 0 : 1) : fail ? 1 - prog(t, 16.6, 16.8) : 0} />
          </g>
        );
      })}

      {/* 5 */}
      {lines(T.name, P).map((s, i, all) => (
        <Rise key={s} w={W} x={m} y={block(all, nameY, i, big)} size={big} inK={prog(t, 17.3 + i * 0.08, 18.1 + i * 0.08, out)} outK={nameOut}>{s}</Rise>
      ))}
      <Rise w={W} x={m} y={barY + (P ? 120 : 120)} size={P ? 62 : 60} weight={500} fill={C.dim} inK={prog(t, 17.7, 18.4, out)} outK={nameOut}>{T.role}</Rise>

      {drawBar()}

      {/* The arrow that does the pushing. */}
      {t < 3.6 && <Cursor at={mixPt({ x: W + 40, y: barY + 260 }, { x: pushX, y: barY + thick / 2 }, prog(t, 0.3, 1.15, out))} color={C.planner} size={cur} show={1 - prog(t, 3.1, 3.5, inOut)} />}
      {t > 10.9 && t < 13.4 && <Cursor at={mixPt({ x: W + 40, y: scoreY + 280 }, { x: m + scoreW, y: scoreY + thick / 2 }, prog(t, 10.9, 11.35, out))} color={C.builder} size={cur} show={1 - prog(t, 13, 13.4, inOut)} />}
    </Stage>
  );
}

import { agents } from "@/content/agents";
import { crewText as T } from "@/content/systems";
import { C, Cursor, inOut, linear, mix, mixPt, out, prog, Rise, soft, Stage, Txt, type FrameProps, type Pt } from "./kit";

export const CREW_SECONDS = 12;
const crew = agents.filter((a) => a.icon);
// 18 workers: from each icon, four draw its own part and two help with the window frame.
const PER_PART = 4, PER_FRAME = 2;
const FLY = 1.5, STITCH = 0.95, BREAK = 8;

type Shape = { d: string; at: (s: number) => Pt; box: { x: number; y: number; w: number; h: number } };

/** Turns points into one path plus an even-speed lookup along it. */
function shape(pts: Pt[]): Shape {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = len[len.length - 1];
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const x = Math.min(...xs), y = Math.min(...ys);
  return {
    d: pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(""),
    box: { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y },
    at: (s) => {
      const want = Math.max(0, Math.min(1, s)) * total;
      let i = 1;
      while (i < len.length - 1 && len[i] < want) i++;
      return mixPt(pts[i - 1], pts[i], (want - len[i - 1]) / (len[i] - len[i - 1] || 1));
    },
  };
}
function roundRect(x: number, y: number, w: number, h: number, r: number): Pt[] {
  const corners = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
  const pts: Pt[] = [{ x: x + r, y }];
  for (const [cx, cy, a] of corners) for (let i = 0; i <= 8; i++) {
    const rad = ((a + (i * 90) / 8) * Math.PI) / 180;
    pts.push({ x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r });
  }
  pts.push({ x: x + r, y });
  return pts;
}

function build(W: number, H: number) {
  const P = H > W;
  const win = P ? { x: 80, y: 90, w: 920, h: 880 } : { x: 380, y: 70, w: 1160, h: 720 };
  const head = P ? { x: win.x + 60, y: win.y + 190, w: 520, h: 66 } : { x: win.x + 80, y: win.y + 170, w: 520, h: 60 };
  const ch = P ? { x: win.x + 60, y: win.y + 370, w: 780, h: 170 } : { x: win.x + 80, y: win.y + 400, w: 560, h: 230 };
  const bub = P ? { x: win.x + 420, y: win.y + 680, w: 420, h: 140 } : { x: win.x + 770, y: win.y + 330, w: 300, h: 170 };
  const curve = Array.from({ length: 61 }, (_, i) => {
    const k = i / 60;
    return { x: ch.x + ch.w * k, y: ch.y + ch.h * (1 - (0.08 + 0.84 * k * k * (1.6 - 0.6 * k) + 0.09 * Math.sin(k * 11) * (1 - k * 0.6))) };
  });
  const home = (P ? [0.2, 0.5, 0.8] : [0.22, 0.5, 0.78]).map((k) => ({ x: W * k, y: P ? 520 : 420 }));
  return { P, win, head, bub, home, frame: shape(roundRect(win.x, win.y, win.w, win.h, 32)), parts: [shape(roundRect(head.x, head.y, head.w, head.h, head.h / 2)), shape(curve), shape(roundRect(bub.x, bub.y, bub.w, bub.h, 40))] };
}
const layouts = new Map<string, ReturnType<typeof build>>();
const layoutFor = (W: number, H: number) => {
  const key = `${W}x${H}`;
  let made = layouts.get(key);
  if (!made) layouts.set(key, (made = build(W, H)));
  return made;
};

const bez = (a: Pt, b: Pt, c: Pt, d: Pt, k: number): Pt => {
  const u = 1 - k, w0 = u ** 3, w1 = 3 * u * u * k, w2 = 3 * u * k * k, w3 = k ** 3;
  return { x: a.x * w0 + b.x * w1 + c.x * w2 + d.x * w3, y: a.y * w0 + b.y * w1 + c.y * w2 + d.y * w3 };
};
type Worker = { a: number; j: number; own: boolean };
const range = (n: number) => Array.from({ length: n }, (_, j) => j);
const partCrew: Worker[][] = crew.map((_, a) => range(PER_PART).map((j) => ({ a, j, own: true })));
const frameCrew: Worker[] = crew.flatMap((_, a) => range(PER_FRAME).map((j) => ({ a, j, own: false })));
const everyone = [...frameCrew, ...partCrew.flat()];
const launchOf = ({ a, j, own }: Worker) => 1 + (own ? 0.3 + a * 0.25 + j * 0.13 : a * 0.08 + j * 0.16);
const breakOf = ({ a, j }: Worker) => BREAK + a * 0.1 + j * 0.06;

function dashes(t: number, list: Worker[]) {
  const n = 1 / list.length;
  return list.map((w) => {
    const land = launchOf(w) + FLY, leave = breakOf(w);
    const k = prog(t, land, land + STITCH, soft) * (1 - prog(t, leave, leave + 0.5, soft));
    return `${(k * n).toFixed(5)} ${((1 - k) * n).toFixed(5)}`;
  }).join(" ");
}

export function CrewFrame({ t, W, H }: FrameProps) {
  const L = layoutFor(W, H);
  const { P, win, home, parts, frame } = L;
  const iconSize = P ? 250 : 300;
  const label = P ? 36 : 32;
  const tagH = label * 1.75;
  const pad = 26;

  /** Where one worker is, and how big, at any moment. */
  const place = (w: Worker, at: number): { p: Pt; k: number } | null => {
    const { a, j, own } = w;
    const go = launchOf(w), land = go + FLY, leave = breakOf(w) + 0.5;
    if (at <= go || at >= leave + 1.8) return null;
    const s = own ? parts[a] : frame;
    const n = own ? PER_PART : PER_FRAME * 3;
    const from = own ? j / n : (a * PER_FRAME + j) / n;
    const fan = own ? ((j + 0.5) / PER_PART - 0.5) * 2 : j ? 1.15 : -1.15;
    const h = home[a];
    if (at < land) {
      // Streams leave their icon in a fan, then all bend through the point the rose arrow is holding.
      const hub = { x: W / 2 + fan * W * 0.1, y: P ? H * 0.8 : H * 0.92 };
      const k = prog(at, go, land, soft);
      return { p: bez(h, { x: h.x + fan * W * 0.2, y: h.y - H * 0.5 }, hub, s.at(from), k), k: Math.min(1, k * 9) };
    }
    if (at < leave - 0.5) {
      const b = prog(at, land, land + STITCH, soft), fade = prog(at, land + STITCH, land + STITCH + 0.3, linear);
      return fade >= 1 ? null : { p: s.at(from + b / n), k: 1 - fade };
    }
    if (at < leave) return { p: s.at(from + (1 - prog(at, leave - 0.5, leave, soft)) / n), k: prog(at, leave - 0.5, leave - 0.3, linear) };
    const k = prog(at, leave, leave + 1.8, soft);
    return { p: bez(s.at(from), { x: W / 2 - fan * W * 0.4, y: H * 0.98 }, { x: h.x - fan * W * 0.16, y: h.y - H * 0.42 }, h, k), k: Math.min(1, (1 - k) * 9) };
  };

  const calm = prog(t, 4.5, 5.2, soft) * (1 - prog(t, BREAK - 0.2, BREAK + 0.3, soft));
  const box = parts.map((p) => p.box);

  // The conductor: calls the crew, points at each part, then reads it all back.
  const rest: Pt = P ? { x: 850, y: 900 } : { x: W - 250, y: 900 };
  const last = { x: box[2].x + box[2].w * 0.62, y: box[2].y + box[2].h * 0.7 };
  const beats: [number, Pt][] = [
    [0, rest], [0.5, rest], [1.4, { x: W / 2, y: P ? H * 0.7 : H * 0.7 }], [2.8, { x: box[0].x + box[0].w * 0.8, y: box[0].y + box[0].h + 40 }], [3.6, { x: box[1].x + box[1].w * 0.75, y: box[1].y + box[1].h * 0.75 }],
    [4.5, { x: box[2].x + box[2].w * 0.7, y: box[2].y + box[2].h + 30 }], [5.5, { x: box[0].x + box[0].w * 0.6, y: box[0].y + box[0].h * 0.7 }], [6.4, { x: box[1].x + box[1].w * 0.6, y: box[1].y + box[1].h * 0.62 }],
    [7.3, last], [BREAK, last], [9.4, { x: W / 2, y: P ? H * 0.7 : H * 0.74 }], [10.9, rest],
  ];
  const rose = beats.slice(1).reduce((p, [when, to], i) => mixPt(p, to, prog(t, beats[i][0], when, soft)), rest);
  const tap = 1 - 0.16 * Math.sin(Math.PI * prog(t, 0.6, 1, linear));

  const type = P ? 100 : 118;
  const lineY = P ? 1140 : 960;
  return (
    <Stage W={W} H={H}>
      {/* The interface. Each outline is drawn by several workers at once. */}
      <path d={frame.d} pathLength={1} strokeDasharray={dashes(t, frameCrew)} fill={C.surface} fillOpacity={0.75 * calm} stroke="#6e6e73" strokeWidth={4} />
      {calm > 0 && (
        <g opacity={calm}>
          {[0, 1, 2].map((i) => <circle key={i} cx={win.x + 44 + i * 30} cy={win.y + 42} r={9} fill={C.line} />)}
          <rect x={win.x} y={win.y + 82} width={win.w * calm} height={2} fill={C.line} />
          <rect x={L.head.x} y={L.head.y} width={L.head.w * calm} height={L.head.h} rx={L.head.h / 2} fill={crew[0].color} />
          <path d={`${parts[1].d}V${box[1].y + box[1].h + 20}H${box[1].x}Z`} fill={crew[1].color} fillOpacity={0.14} />
          {[0.72, 0.46].map((k, i) => <rect key={k} x={L.bub.x + 38} y={L.bub.y + L.bub.h * (0.32 + i * 0.26)} width={(L.bub.w - 76) * k * calm} height={16} rx={8} fill={crew[2].color} />)}
        </g>
      )}
      {parts.map((p, a) => <path key={a} d={p.d} pathLength={1} strokeDasharray={dashes(t, partCrew[a])} fill="none" stroke={crew[a].color} strokeWidth={a === 1 ? 9 : 5} strokeLinejoin="round" />)}

      {/* Selection frames, name tags, and the icons that travel between home and tag. */}
      {crew.map((agent, a) => {
        const b = box[a], x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2;
        const settle = prog(t, 1.9 + a * 0.25, 3 + a * 0.25) * (1 - prog(t, BREAK + 0.4 + a * 0.1, BREAK + 1.5 + a * 0.1, inOut));
        const sel = prog(t, 2.9 + a * 0.25, 3.5 + a * 0.25, out) * (1 - prog(t, BREAK, BREAK + 0.4, soft));
        const tagW = agent.name.length * label * 0.58 + label * 2.3;
        const tag = { x: x + w - tagW, y: y - tagH - 12 };
        const size = mix(iconSize, label * 1.05, settle);
        const c = mixPt(home[a], { x: tag.x + label * 1.05, y: tag.y + tagH / 2 }, settle);
        const open = (prog(t, 0.75, 1.35, out) * (1 - prog(t, 1.9, 2.5, soft)) + prog(t, 9.2, 9.8, out) * (1 - prog(t, 10.5, 11.2, soft))) * 2.6;
        return (
          <g key={agent.id}>
            {sel > 0 && (
              <g opacity={sel}>
                <rect x={x} y={y} width={w} height={h} fill="none" stroke={agent.color} strokeWidth={2.5} strokeOpacity={0.7} />
                {[[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([hx, hy], i) => <rect key={i} x={hx - 8 * sel} y={hy - 8 * sel} width={16 * sel} height={16 * sel} fill={C.ground} stroke={agent.color} strokeWidth={3} />)}
                <rect x={tag.x} y={tag.y} width={tagW} height={tagH} rx={tagH / 2} fill={C.surface2} stroke={agent.color} strokeWidth={2} />
                <Txt x={tag.x + label * 1.8} y={tag.y + tagH / 2 + label * 0.35} size={label}>{agent.name}</Txt>
              </g>
            )}
            <g transform={`translate(${c.x} ${c.y}) scale(${(size / 24).toFixed(4)})`} fill={agent.color} fillRule="evenodd">
              {open < 0.02 ? <path d={agent.icon} transform="translate(-12 -12)" /> : [0, 1].map((i) => (
                <svg key={i} x={i ? open : -12 - open} y={-12} width={12} height={24} viewBox={`${i * 12} 0 12 24`}><path d={agent.icon} /></svg>
              ))}
            </g>
          </g>
        );
      })}

      {/* The workers, each with two fading echoes. */}
      {[2, 1, 0].map((g) => everyone.map((w, i) => {
        const now = place(w, t - g * 0.05);
        return now ? <g key={`${g}-${i}`} opacity={[1, 0.3, 0.14][g]}><Cursor at={now.p} color={crew[w.a].color} size={(P ? 1.15 : 1.1) * (1 - g * 0.1)} show={now.k} /></g> : null;
      }))}

      <Rise w={W} anchor="middle" x={W / 2} y={lineY} size={type} inK={t < 5 ? 1 : prog(t, 10.7, 11.6, out)} outK={t < 5 ? prog(t, 3.9, 4.6) : 0}>{T.direct}</Rise>
      <Rise w={W} anchor="middle" x={W / 2} y={lineY} size={type} inK={prog(t, 4.8, 5.6, out)} outK={prog(t, 7.9, 8.6)}>{T.check}</Rise>
      <Cursor at={rose} color={C.planner} size={(P ? 1.9 : 1.8) * tap} />
    </Stage>
  );
}

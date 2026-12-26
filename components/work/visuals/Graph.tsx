import { workArt } from "@/content/work";
import { Pointer, Pulse, type VisualProps } from "./shared";

type Kind = keyof typeof workArt.graph;
/** Each node has a wide position and a tall one, so labels stay readable on a phone. */
const nodes: Record<string, { kind: Kind; wide: [number, number]; tall: [number, number]; mini?: [number, number] }> = {
  q: { kind: "question", wide: [58, 214], tall: [170, 24], mini: [48, 104] },
  c1: { kind: "claim", wide: [204, 128], tall: [98, 108], mini: [128, 46] },
  c2: { kind: "claim", wide: [214, 302], tall: [262, 112], mini: [132, 164] },
  m1: { kind: "method", wide: [352, 44], tall: [42, 206] },
  r1: { kind: "result", wide: [366, 178], tall: [140, 202], mini: [204, 104] },
  d1: { kind: "dataset", wide: [386, 316], tall: [230, 212] },
  m2: { kind: "method", wide: [270, 408], tall: [300, 290] },
  p1: { kind: "paper", wide: [546, 108], tall: [96, 312], mini: [278, 46] },
  p2: { kind: "paper", wide: [572, 252], tall: [190, 316], mini: [282, 164] },
  p3: { kind: "paper", wide: [520, 404], tall: [270, 392] },
};
const edges: [string, string][] = [["q", "c2"], ["c1", "m1"], ["m1", "p1"], ["r1", "p2"], ["r1", "d1"], ["c2", "d1"], ["c2", "m2"], ["d1", "p2"], ["d1", "p3"], ["m2", "p3"]];
const evidence: [string, string][] = [["q", "c1"], ["c1", "r1"], ["r1", "p1"]];
const lit = new Set(evidence.flat());

const BOX = { wide: "0 0 620 440", tall: "0 0 340 416", mini: "0 0 324 210" };
const FROM: Record<keyof typeof BOX, [number, number]> = { wide: [-180, 70], tall: [44, -110], mini: [-74, 58] };

function Layout({ play, shape, className = "" }: VisualProps & { shape: "wide" | "tall" | "mini"; className?: string }) {
  const at = (id: string) => nodes[id][shape] ?? nodes[id].tall;
  const shown = ([a, b]: [string, string]) => shape !== "mini" || Boolean(nodes[a].mini && nodes[b].mini);
  const line = ([a, b]: [string, string]) => `M${at(a).join(" ")}L${at(b).join(" ")}`;
  const [px, py] = at("p1");
  return (
    <svg viewBox={BOX[shape]} fill="none" className={`h-auto w-full overflow-visible ${className}`}>
      <g stroke="#55555b" strokeWidth="1.25">{edges.filter(shown).map((e) => <path key={e.join()} d={line(e)} />)}</g>
      <g stroke="var(--accent)" strokeWidth="2">{evidence.map((e) => <path key={e.join()} d={line(e)} />)}</g>
      {evidence.map((e, i) => <Pulse key={e.join()} d={line(e)} color="#fff" play={play} delay={i * 520} duration={620} />)}
      {Object.entries(nodes).filter(([, n]) => shape !== "mini" || n.mini).map(([id, n]) => {
        const [x, y] = at(id);
        const label = workArt.graph[n.kind];
        const w = label.length * 8 + 28;
        const on = lit.has(id);
        const end = id === "p1";
        return (
          <g key={id}>
            <rect x={x - w / 2} y={y - 17} width={w} height="34" rx="17" fill={end ? "var(--accent)" : on ? "#2a0f15" : "#161617"} stroke={on ? "var(--accent)" : "#55555b"} strokeWidth="1.25" />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="14.5" fontWeight={on ? 500 : 400} fill={end ? "var(--accent-fg)" : on ? "#fff" : "var(--dim)"}>{label}</text>
          </g>
        );
      })}
      <Pointer x={px + 22} y={py + 9} color="#ffb84d" edge="#000" play={play} from={FROM[shape]} delay={1040} duration={800} />
    </svg>
  );
}

export function Graph({ play }: VisualProps) {
  return (
    <>
      <Layout play={play} shape="wide" className="hidden md:block" />
      <Layout play={play} shape="tall" className="md:hidden" />
    </>
  );
}

/** Phone card: the evidence path and one road not taken. */
export function GraphCompact({ play }: VisualProps) {
  return <Layout play={play} shape="mini" />;
}

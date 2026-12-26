import { workArt } from "@/content/work";
import { Pointer, Pulse, role, type VisualProps } from "./shared";

const t = workArt.rooms;
const seats = [{ x: 20, name: t.guest, d: "M210 142C210 172 85 166 85 196" }, { x: 155, name: t.guest, d: "M210 142V196" }, { x: 290, name: t.guest, d: "M210 142C210 172 335 166 335 196" }];

/** One frame of film. The hills sit at the same point in every window, because the room is in sync. */
function Still({ x, y, w, h, id }: { x: number; y: number; w: number; h: number; id: string }) {
  return (
    <g>
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={w * 0.05} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill="#1c2430" />
        <circle cx={x + w * 0.72} cy={y + h * 0.36} r={h * 0.13} fill="#ffd9a0" />
        <path d={`M${x} ${y + h * 0.78}L${x + w * 0.3} ${y + h * 0.42}L${x + w * 0.52} ${y + h * 0.66}L${x + w * 0.7} ${y + h * 0.5}L${x + w} ${y + h * 0.8}V${y + h}H${x}Z`} fill="#3d5a73" />
        <rect x={x + w * 0.07} y={y + h * 0.87} width={w * 0.86} height={h * 0.028} rx="1" fill="#fff" fillOpacity="0.35" />
        <rect x={x + w * 0.07} y={y + h * 0.87} width={w * 0.5} height={h * 0.028} rx="1" fill="#ff6b86" />
        <circle cx={x + w * 0.57} cy={y + h * 0.884} r={h * 0.032} fill="#fff" />
      </g>
    </g>
  );
}

export function Rooms({ play }: VisualProps) {
  return (
    <svg viewBox="0 0 420 300" fill="none" className="h-auto w-full overflow-visible">
      {seats.map((s) => <path key={s.x} d={s.d} stroke="#a9a9b0" strokeWidth="1.25" />)}
      {seats.map((s, i) => <Pulse key={s.x} d={s.d} color={role.planner} play={play} delay={900 + i * 60} duration={700} />)}
      <Still x={110} y={8} w={200} h={122} id="room-host" />
      <g transform="translate(161 131)"><rect width="98" height="24" rx="12" fill="var(--surface)" stroke="#a9a9b0" /><text x="49" y="16" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--fg)">{t.event}</text></g>
      {seats.map((s, i) => <Still key={s.x} x={s.x} y={196} w={130 - 20} h={68} id={`room-${i}`} />)}
      <text x="322" y="22" fontSize="12.5" fill="var(--dim)">{t.host}</text>
      {seats.map((s) => <text key={s.x} x={s.x + 55} y={284} textAnchor="middle" fontSize="12.5" fill="var(--dim)">{s.name}</text>)}
      <Pointer x={225} y={117} color={role.planner} play={play} from={[-90, 0]} delay={100} duration={800} />
    </svg>
  );
}

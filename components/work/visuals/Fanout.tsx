import { workArt } from "@/content/work";
import { Pointer, Pulse, role, type VisualProps } from "./shared";

const t = workArt.fanout;
const MID = 128;
const items = [26, 94, 162, 230];
const FAILED = 3;
const out = (y: number) => `M72 ${MID}C104 ${MID} 96 ${y} 124 ${y}`;
const back = (y: number) => `M176 ${y}C208 ${y} 200 ${MID} 230 ${MID}`;
const CHECK = `M288 ${MID}H314`;
const RETRY = `M356 ${MID + 19}V256Q356 274 338 274H168Q150 274 150 254`;

function Stage({ x, w, label }: { x: number; w: number; label: string }) {
  return (
    <g>
      <rect x={x} y={MID - 18} width={w} height="36" rx="12" fill="var(--surface)" stroke="var(--fg)" strokeWidth="1.25" />
      <text x={x + w / 2} y={MID + 5.2} textAnchor="middle" fontSize="15" fontWeight="500" fill="var(--fg)">{label}</text>
    </g>
  );
}

export function Fanout({ play }: VisualProps) {
  return (
    <svg viewBox="0 0 400 306" fill="none" className="h-auto w-full overflow-visible">
      <g stroke="#a9a9b0" strokeWidth="1.25">
        {items.map((y) => <g key={y}><path d={out(y)} /><path d={back(y)} /></g>)}
        <path d={CHECK} />
      </g>
      <path d={RETRY} stroke={role.planner} strokeWidth="1.5" strokeDasharray="4 4" />
      {items.map((y, i) => (
        <g key={y}>
          <Pulse d={out(y)} color={role.builder} play={play} />
          <Pulse d={back(y)} color={role.builder} play={play} delay={900 + i * 110} />
        </g>
      ))}
      <Pulse d={CHECK} color={role.validator} play={play} delay={1900} duration={500} />
      <Pulse d={RETRY} color={role.planner} play={play} delay={2400} duration={1300} />

      {items.map((y, i) => {
        const ink = i === FAILED ? role.planner : "var(--fg)";
        return (
          <g key={y}>
            <rect x="124" y={y - 20} width="52" height="40" rx="9" fill="var(--surface)" stroke={ink} strokeWidth="1.25" />
            <path d={`M134 ${y - 8}H164M134 ${y}H158M134 ${y + 8}H150`} stroke={ink} strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
            <Pointer x={164} y={y + 5} color={i === FAILED ? role.planner : role.builder} play={play} from={[-30, -8]} delay={500 + i * 90} duration={700} />
          </g>
        );
      })}
      <Stage x={4} w={68} label={t.plan} />
      <Stage x={230} w={58} label={t.edit} />
      <Stage x={314} w={84} label={t.validate} />
      <Pointer x={56} y={MID + 11} color={role.planner} />
      <Pointer x={374} y={MID + 11} color={role.validator} play={play} from={[-50, 0]} delay={1700} />
      <text x="344" y="296" textAnchor="end" fontSize="14" fill={role.planner}>{t.retry}</text>
    </svg>
  );
}

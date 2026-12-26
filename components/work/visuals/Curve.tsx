import { workArt } from "@/content/work";
import { Pointer, Pulse, role, type VisualProps } from "./shared";

const t = workArt.curve;
const FIT = "M20 160C140 150 270 120 400 28";
const BAND = "M20 152C140 140 270 104 400 8V48C270 136 140 160 20 168Z";
const quotes = [[64, 158], [149, 136], [245, 114], [303, 83], [373, 48]];

export function Curve({ play }: VisualProps) {
  return (
    <div>
      <svg viewBox="0 0 420 190" fill="none" className="h-auto w-full overflow-visible">
        <path d={BAND} fill={role.validator} fillOpacity="0.12" />
        <path d="M20 8V180H404" stroke="#a9a9b0" strokeWidth="1.25" strokeLinecap="round" />
        <path d="M198.6 180V134" stroke={role.validator} strokeWidth="1.25" strokeDasharray="3 4" />
        <path d={FIT} stroke={role.validator} strokeWidth="2" strokeLinecap="round" />
        <Pulse d={FIT} color="#6cc3ff" play={play} duration={1400} />
        {quotes.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="var(--fg)" stroke="var(--surface)" strokeWidth="2" />)}
        <circle cx="198.6" cy="127" r="6" fill="var(--surface)" stroke={role.validator} strokeWidth="1.75" />
        <Pointer x={201} y={130} color={role.validator} play={play} from={[-135, 28]} delay={200} duration={1200} />
      </svg>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-dim">
        <li className="flex items-center gap-2"><span className="size-2 rounded-full bg-fg" />{t.quotes}</li>
        <li className="flex items-center gap-2"><span className="h-0.5 w-4 rounded-full" style={{ background: role.validator }} />{t.fit}</li>
        <li className="flex items-center gap-2"><span className="size-2.5 rounded-full border-[1.5px]" style={{ borderColor: role.validator }} />{t.estimate}</li>
      </ul>
    </div>
  );
}

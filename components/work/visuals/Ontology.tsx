import type { CSSProperties } from "react";
import { workArt } from "@/content/work";
import styles from "../work.module.css";
import { Pointer, Pulse, role, type VisualProps } from "./shared";

const { document, record, quote, rows, states, note } = workArt.ontology;

function StateMark({ state }: { state: keyof typeof states }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
      {state === "offered" && <><circle cx="9" cy="9" r="8.25" fill={role.builder} /><path d="M5.4 9.3 8 11.8l4.6-5.3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></>}
      {state === "silent" && <><circle cx="9" cy="9" r="8.25" stroke="var(--fg)" strokeWidth="1.25" /><path d="M5.5 9h7" stroke="var(--fg)" strokeWidth="1.5" strokeLinecap="round" /></>}
      {state === "unread" && <circle cx="9" cy="9" r="8.25" stroke="var(--dim)" strokeWidth="1.25" strokeDasharray="2.6 2.6" />}
    </svg>
  );
}

const Bar = ({ w }: { w: string }) => <div className="h-1.5 rounded-full bg-surface-2" style={{ width: w }} />;

/** Heights are fixed so the connector lands exactly on the quote (y 174) and the first row (y 85). */
const LINK = "M4 174C56 174 40 85 92 85";
const LINK_DOWN = "M20 2V42";

export function Ontology({ play }: VisualProps) {
  return (
    <div>
      <div className="grid md:grid-cols-[minmax(0,1fr)_96px_minmax(0,1.35fr)]">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface md:h-80">
          <div className="flex h-[52px] items-center px-5 text-[0.9375rem] font-medium md:px-6">{document}</div>
          <div className="grid gap-3.5 px-5 pt-6 md:px-6"><Bar w="94%" /><Bar w="88%" /><Bar w="61%" /></div>
          <div className="relative mt-5 flex h-16 items-center px-5 md:px-6">
            <div className="absolute inset-y-0.5 left-3 right-3 rounded-lg md:left-4 md:right-0 md:rounded-r-none" style={{ background: "#fff5e2" }}>
              <div className={`h-full rounded-[inherit] ${play ? styles.sweep : ""}`} style={{ background: "#ffe3b3" }} />
            </div>
            <p className="relative text-[0.9375rem] leading-snug text-pretty">{quote}</p>
          </div>
          <div className="grid gap-3.5 px-5 pb-5 pt-5 md:px-6"><Bar w="90%" /><Bar w="72%" /><div className="hidden gap-3.5 md:grid"><Bar w="84%" /><Bar w="93%" /></div></div>
        </div>

        <svg viewBox="0 0 96 320" width="96" height="320" fill="none" className="relative z-10 hidden overflow-visible md:block">
          <path d={LINK} stroke={role.retriever} strokeWidth="1.5" />
          <circle cx="2" cy="174" r="4" fill={role.retriever} /><circle cx="94" cy="85" r="4" fill={role.retriever} />
          <Pulse d={LINK} color="#ffb84d" play={play} delay={600} />
          <Pointer x={52} y={128} color={role.retriever} play={play} from={[-46, 46]} delay={600} />
        </svg>
        <svg viewBox="0 0 40 44" width="40" height="44" fill="none" className="relative z-10 ml-5 overflow-visible md:hidden">
          <path d={LINK_DOWN} stroke={role.retriever} strokeWidth="1.5" />
          <circle cx="20" cy="0" r="4" fill={role.retriever} /><circle cx="20" cy="44" r="4" fill={role.retriever} />
          <Pulse d={LINK_DOWN} color="#ffb84d" play={play} delay={600} />
          <Pointer x={24} y={18} color={role.retriever} play={play} from={[0, -18]} delay={600} />
        </svg>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface md:h-80">
          <div className="flex h-[52px] items-center px-5 text-[0.9375rem] font-medium md:px-6">{record}</div>
          {rows.map((r, i) => (
            <div key={r.attribute} className="relative grid h-[67px] grid-cols-[minmax(0,1fr)_104px] items-center gap-x-3 border-t border-line px-5 text-[0.9375rem] leading-tight lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_104px] md:px-6">
              {i === 0 && play && <div className={`absolute inset-0 ${styles.flash}`} style={{ background: "#ffe7bf", "--delay": "1150ms" } as CSSProperties} />}
              <span className="relative font-medium">{r.attribute}<span className="mt-1 block text-[0.875rem] font-normal text-dim lg:hidden">{r.value}</span></span>
              <span className={`relative hidden lg:block ${r.state === "offered" ? "" : "text-dim"}`}>{r.value}</span>
              <span className="relative flex items-center gap-2 text-[0.875rem]"><StateMark state={r.state} />{states[r.state]}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-[0.8125rem] text-dim">{note}</p>
    </div>
  );
}

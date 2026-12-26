import type { Agent } from "@/content/agents";

/** Rounded pointer: soft corners, sides that curve in towards the tail. Tip at about (2.6, 2.6). */
export const CURSOR_PATH =
  "M2.7 4.9C2.2 3.4 3.5 2.1 5 2.7L20.4 8.9C22.1 9.6 22 12 20.2 12.5L14.6 14C14.2 14.1 13.9 14.4 13.8 14.8L12.1 20.3C11.6 22 9.3 22.1 8.6 20.5Z";

/** A named pointer. The agent's own icon sits in its tag. */
export function AgentCursor({ agent, small = false, tag = true }: { agent: Agent; small?: boolean; /** Off for the anonymous workers in the swarm. */ tag?: boolean }) {
  const icon = small ? 11 : 13;
  return (
    <>
      <svg width={small ? 19 : 24} height={small ? 19 : 24} viewBox="0 0 24 24" aria-hidden="true" className="block" style={{ filter: "drop-shadow(0 2px 5px rgb(0 0 0 / .45))" }}>
        <path d={CURSOR_PATH} fill={agent.color} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {tag && <span
        className={`ml-4 flex w-max items-center gap-1.5 rounded-full rounded-tl-[4px] py-[3px] font-semibold leading-tight tracking-[-0.01em] text-black ${small ? "px-2 text-[11px]" : "px-2.5 text-[13px]"}`}
        style={{ background: agent.color, boxShadow: "0 2px 10px rgb(0 0 0 / .25)" }}
      >
        {agent.icon && (
          <svg width={icon} height={icon} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" clipRule="evenodd" aria-hidden="true"><path d={agent.icon} /></svg>
        )}
        {agent.name}
      </span>}
    </>
  );
}

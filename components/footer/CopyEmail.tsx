"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { contactCopy } from "@/content/closing";
import { spring } from "@/lib/motion";

type Status = "idle" | "copied" | "selected";

/** The address is the button. The cursor under it names the action, then confirms it. */
export function CopyEmail({ email }: { email: string }) {
  const address = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [status, setStatus] = useState<Status>("idle");
  const [attempt, setAttempt] = useState(0);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), status === "copied" ? 2400 : 6000);
    return () => clearTimeout(timer);
  }, [status, attempt]);

  const copy = async () => {
    let next: Status = "copied";
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Blocked or not a secure context: select the address so it can be copied by hand.
      const selection = window.getSelection();
      if (address.current && selection) selection.selectAllChildren(address.current);
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch {}
      next = copied ? "copied" : "selected";
    }
    setStatus(next);
    setAttempt((n) => n + 1);
  };

  const label = status === "idle" ? contactCopy.copy : contactCopy[status];
  const announcement = status === "copied" ? contactCopy.copiedAnnouncement : status === "selected" ? contactCopy.selectedAnnouncement : "";

  return (
    <div data-build="row" className="@container mt-16 md:mt-28">
      <button
        type="button"
        onClick={copy}
        onPointerEnter={(e) => e.pointerType === "mouse" && setNear(true)}
        onPointerLeave={() => setNear(false)}
        onFocus={() => setNear(true)}
        onBlur={() => setNear(false)}
        className="block w-full rounded-lg text-left"
      >
        {/* Sized from the container so the address always fits on one line. */}
        <span ref={address} className="block text-[9.1cqi] leading-[1.15] font-semibold tracking-[-0.05em] whitespace-nowrap select-text">
          {email}
        </span>
        <motion.span
          className="mt-1 ml-[24cqi] flex w-fit items-start md:ml-[62cqi]"
          initial={false}
          animate={reduced ? { x: 0, y: 0 } : near || status !== "idle" ? { x: -6, y: -8 } : { x: 0, y: 0 }}
          transition={spring}
        >
          <svg aria-hidden width="24" height="28" viewBox="0 0 24 28" className="shrink-0">
            <path d="M3 2.5v20l5.2-4.6 3.5 7.7 3.9-1.8-3.5-7.5 7-.6L3 2.5Z" fill="var(--accent)" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span className="mt-5 -ml-1 flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-[0.9375rem] leading-tight font-medium whitespace-nowrap text-accent-fg">
            {status === "copied" && (
              <motion.span key={attempt} className="flex" initial={reduced ? false : { scale: 0.3, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...spring, damping: 14 }}>
                <Check aria-hidden size={16} strokeWidth={3} />
              </motion.span>
            )}
            {label}
          </span>
        </motion.span>
      </button>
      <p role="status" aria-live="polite" className="sr-only">{announcement}</p>
    </div>
  );
}

import type { ReactNode } from "react";
import type { Tone } from "@/content/types";

/** Every top-level section goes through this so the navbar can read data-tone. */
export function Section({ id, tone, label, className = "", children }: { id: string; tone: Tone; label: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} data-tone={tone} aria-label={label} className={`relative bg-bg text-fg ${className}`}>
      {children}
    </section>
  );
}

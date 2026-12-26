"use client";

import { useState } from "react";
import { crewColors } from "@/content/agents";
import type { SkillGroup } from "@/content/types";

/** Text of the rows that step back. 5.1:1 on black. */
const receded = "text-[#7d7d82]";
const fade = "transition-colors duration-300 ease-apple";

export function SkillRows({ groups }: { groups: SkillGroup[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const active = hovered ?? focused ?? pinned;

  return (
    <div className="mt-16 md:mt-24">
      {groups.map(({ id, label, note, items }, g) => {
        const on = active === id;
        const off = active !== null && !on;
        return (
          <div
            key={id}
            data-build="row"
            className="relative grid gap-x-8 gap-y-5 border-t border-line py-9 md:grid-cols-12 md:items-baseline md:py-12"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(id)}
            onPointerLeave={() => setHovered(null)}
            onClick={() => setPinned((current) => (current === id ? null : id))}
          >
            <span
              aria-hidden
              className={`absolute inset-x-0 -top-px h-px origin-left bg-fg transition-transform duration-700 ease-apple ${on ? "scale-x-100" : "scale-x-0"}`}
            />
            <div className="md:col-span-4">
              <h3 id={`skills-${id}`} className={`display-md ${fade} ${off ? receded : "text-fg"}`}>
                {/* The click bubbles to the row, which owns the toggle. */}
                <button
                  type="button"
                  aria-pressed={pinned === id}
                  className="block text-left tracking-[inherit]"
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setFocused(id)}
                  onBlur={() => setFocused(null)}
                >
                  {label}
                </button>
              </h3>
              <p className={`mt-1 max-w-[28ch] ${fade} ${off ? receded : "text-dim"}`}>{note}</p>
            </div>
            <ul
              role="list"
              aria-labelledby={`skills-${id}`}
              className={`text-[clamp(1.375rem,2.5vw,2.25rem)] leading-[1.32] font-medium tracking-[-0.028em] md:col-span-8 ${fade} ${on ? "text-fg" : off ? receded : "text-dim"}`}
            >
              {items.map((item, i) => (
                <li key={item} className="inline">
                  <span className={`whitespace-nowrap ${fade}`} style={off ? undefined : { color: crewColors[(g * 5 + i + 4) % crewColors.length] }}>
                    {item}
                    {i < items.length - 1 && <span aria-hidden>,</span>}
                  </span>{" "}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

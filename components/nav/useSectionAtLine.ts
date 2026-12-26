import { useEffect, useState } from "react";
import type { Tone } from "@/content/types";

export type SectionAtLine = { id: string; tone: Tone };

/**
 * Which section crosses a horizontal line of the viewport. `line` is a distance from the
 * top: a value of 1 or less is a share of the viewport height, anything larger is pixels.
 * An IntersectionObserver squeezed down to that one line does the work, so nothing is
 * measured while scrolling.
 */
export function useSectionAtLine(line: number, initial: SectionAtLine): SectionAtLine {
  const [current, setCurrent] = useState(initial);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("section[data-tone], footer[data-tone]"));
    const crossing = new Set<HTMLElement>();
    let observer: IntersectionObserver | undefined;

    const observe = () => {
      observer?.disconnect();
      crossing.clear();
      const height = window.innerHeight;
      const y = Math.round(line <= 1 ? height * line : line);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (entry.isIntersecting) crossing.add(el);
            else crossing.delete(el);
          }
          // Later in the document wins, so a nested section beats the one around it.
          const top = sections.findLast((el) => crossing.has(el));
          if (!top) return;
          const next: SectionAtLine = { id: top.id, tone: top.dataset.tone === "light" ? "light" : "dark" };
          setCurrent((prev) => (prev.id === next.id && prev.tone === next.tone ? prev : next));
        },
        { rootMargin: `-${y}px 0px -${Math.max(0, height - y - 1)}px 0px` },
      );
      sections.forEach((el) => observer?.observe(el));
    };

    observe();
    window.addEventListener("resize", observe);
    return () => {
      window.removeEventListener("resize", observe);
      observer?.disconnect();
    };
  }, [line]);

  return current;
}

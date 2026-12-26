"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { contactCopy } from "@/content/closing";
import type { Milestone } from "@/content/types";
import { OrgLogo } from "@/components/ui/OrgLogo";
import { scrollSpring } from "@/lib/motion";

/** Unread text. 4.6:1 on the light background, so it is quiet but still readable. */
const settle = "text-[#6e6e73] transition-colors duration-500 ease-apple";

export function Timeline({ milestones }: { milestones: Milestone[] }) {
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: track, offset: ["start 62%", "end 62%"] });
  const smooth = useSpring(scrollYProgress, scrollSpring);
  const head = useMotionValue(0);
  const headY = useTransform(head, (v) => `${v * 100}%`);

  // Everything is in full contrast until the client takes over, so no-JS readers lose nothing.
  const [reached, setReached] = useState(milestones.length);

  useEffect(() => {
    if (reduced) {
      head.set(1);
      return;
    }
    const trackEl = track.current;
    const listEl = list.current;
    if (!trackEl || !listEl) return;

    let stops: number[] = [];
    const update = (v: number) => {
      head.set(v);
      setReached(stops.filter((stop) => stop <= v + 0.002).length);
    };
    const measure = () => {
      const height = trackEl.offsetHeight || 1;
      stops = Array.from(listEl.children, (item) => (item as HTMLElement).offsetTop / height);
      update(smooth.get());
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(trackEl);
    const unsubscribe = smooth.on("change", update);
    return () => {
      observer.disconnect();
      unsubscribe();
    };
  }, [reduced, smooth, head]);

  return (
    <div ref={track} className="relative pl-10 sm:pl-14 lg:col-span-7 lg:pt-24 lg:pl-20">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-px bg-line">
        <motion.div className="absolute inset-y-0 -left-px w-[3px] origin-top rounded-full bg-accent" style={{ scaleY: head }} />
        {/* Full-height carriage: moving it by a percentage moves the arrow along the rail. */}
        <motion.div className="absolute inset-y-0 left-0" style={{ y: headY }}>
          <svg width="24" height="28" viewBox="0 0 24 28" className="absolute -top-1 -left-[3px] drop-shadow-[0_2px_5px_rgb(0_0_0/0.22)]">
            <path d="M3 2.5v20l5.2-4.6 3.5 7.7 3.9-1.8-3.5-7.5 7-.6L3 2.5Z" fill="var(--accent)" stroke="#fff" strokeWidth="1.75" strokeLinejoin="round" />
          </svg>
        </motion.div>
      </div>

      <ol ref={list} role="list">
        {milestones.map((milestone, i) => (
          <Entry key={milestone.id} milestone={milestone} reached={i < reached} last={i === milestones.length - 1} />
        ))}
      </ol>
    </div>
  );
}

function Entry({ milestone, reached, last }: { milestone: Milestone; reached: boolean; last: boolean }) {
  const { org, date, title, place, detail, points, link, kind } = milestone;
  const work = kind === "work";
  const strong = `${settle} group-data-[reached=true]/entry:text-fg`;
  const soft = `${settle} group-data-[reached=true]/entry:text-dim`;

  return (
    <li data-reached={reached} className={`group/entry ${last ? "" : work ? "pb-20 md:pb-28" : "pb-14 md:pb-16"}`}>
      {work ? (
        <div data-build="card">
          <div className="flex items-center gap-4">
            {org && (
              <span className="flex opacity-60 transition-opacity duration-500 ease-apple group-data-[reached=true]/entry:opacity-100">
                <OrgLogo org={org} size={56} />
              </span>
            )}
            <p className={`tabular-nums ${soft}`}>{date}</p>
          </div>
          <h3 className={`display-md mt-6 ${strong}`}>
            {title}
            <span className={`mt-1 block font-medium ${soft}`}>{place}</span>
          </h3>
          <p className={`lead mt-5 max-w-[42ch] ${strong}`}>{detail}</p>
          {points && (
            <ul role="list" className="mt-7 max-w-[58ch] border-b border-line">
              {points.map((point) => (
                <li key={point} className={`border-t border-line py-4 ${strong}`}>{point}</li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div data-build="row">
          <p className={`text-[0.9375rem] tabular-nums ${soft}`}>{date}</p>
          <h3 className={`mt-1.5 max-w-[34ch] text-[1.375rem] leading-[1.2] tracking-[-0.022em] ${strong}`}>{title}</h3>
          <p className={`mt-1.5 ${strong}`}>{place}</p>
          <p className={`mt-3 max-w-[56ch] ${soft}`}>{detail}</p>
          {link && (
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex min-h-11 items-center font-medium text-accent underline decoration-current/30 underline-offset-4 transition-colors duration-200 hover:decoration-current"
            >
              {link.label}
              <span className="sr-only"> {contactCopy.newTab}</span>
            </a>
          )}
        </div>
      )}
    </li>
  );
}

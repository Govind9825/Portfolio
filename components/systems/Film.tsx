"use client";

import { Pause, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { FilmId } from "@/remotion/films";
import type { Seek } from "./FilmPlayer";
import { REDUCED, useMedia } from "./useMedia";

const FilmPlayer = dynamic(() => import("./FilmPlayer"), { ssr: false });

/** Matches the `md:` breakpoint that switches the frame from 4:5 to 16:9. */
const TALL_QUERY = "(max-width: 767px)";

type Props = {
  film: FilmId;
  title: string;
  description: string;
  /** Server-rendered first frame. It holds the space until the player takes over. */
  poster: ReactNode;
  className?: string;
  seek?: Seek;
  onSecond?: (second: number) => void;
};

export function Film({ film, title, description, poster, className = "", seek, onSecond }: Props) {
  const root = useRef<HTMLElement>(null);
  const descriptionId = useId();
  const reduced = useMedia(REDUCED);
  const tall = useMedia(TALL_QUERY);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [ready, setReady] = useState(false);
  /** null until the visitor presses the button; then their choice wins. */
  const [choice, setChoice] = useState<boolean | null>(null);

  const wanted = choice ?? !reduced;
  const playing = wanted && inView && !hidden;
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const load = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      load.disconnect();
    }, { rootMargin: "600px 0px" });
    const view = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    load.observe(el);
    view.observe(el);
    const visibility = () => setHidden(document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      load.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <figure ref={root} aria-label={title} aria-describedby={descriptionId} className={`relative aspect-[4/5] overflow-hidden bg-black md:aspect-video ${className}`}>
      {!ready && <div className="absolute inset-0">{poster}</div>}
      {near && (
        <div className="absolute inset-0" aria-hidden="true">
          <FilmPlayer key={tall ? "tall" : "wide"} film={film} tall={tall} playing={playing} parked={reduced} seek={seek} onReady={onReady} onSecond={onSecond} />
        </div>
      )}
      <figcaption id={descriptionId} className="sr-only">{description}</figcaption>
      <button
        type="button"
        onClick={() => setChoice(!wanted)}
        aria-label={`${wanted ? "Pause" : "Play"} ${title.toLowerCase()}`}
        className="glass absolute right-4 bottom-4 grid size-11 place-items-center rounded-full text-fg transition-transform duration-200 ease-apple active:scale-95 md:right-6 md:bottom-6 md:size-12"
      >
        {wanted ? <Pause size={18} fill="currentColor" strokeWidth={0} aria-hidden /> : <Play size={18} fill="currentColor" strokeWidth={0} className="translate-x-px" aria-hidden />}
      </button>
    </figure>
  );
}

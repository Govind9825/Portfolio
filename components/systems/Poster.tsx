import { films, TALL, WIDE, type FilmId } from "@/remotion/films";

/** First frame of a film as static SVG, in both crops. CSS picks one, so nothing shifts. */
export function Poster({ film }: { film: FilmId }) {
  const { Frame } = films[film];
  return (
    <>
      <div className="h-full md:hidden"><Frame t={0} {...TALL} /></div>
      <div className="hidden h-full md:block"><Frame t={0} {...WIDE} /></div>
    </>
  );
}

"use client";

import { Player, type PlayerRef } from "@remotion/player";
import { memo, useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { films, TALL, WIDE, type FilmId } from "@/remotion/films";
import { FPS } from "@/remotion/kit";

/** One stable Remotion component per film: it only turns the current frame into seconds. */
function makeComposition(id: FilmId) {
  const { Frame } = films[id];
  return memo(function Composition() {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();
    return <AbsoluteFill><Frame t={frame / fps} W={width} H={height} /></AbsoluteFill>;
  });
}
const compositions = { crew: makeComposition("crew"), latency: makeComposition("latency"), pipeline: makeComposition("pipeline") };

/** Jump to second `to`, or to `settled` while paused, so a still frame is never mid-transition. `n` makes repeat requests distinct. */
export type Seek = { to: number; settled: number; n: number };

export type FilmPlayerProps = {
  film: FilmId;
  tall: boolean;
  playing: boolean;
  /** Start parked on the film's representative frame. */
  parked: boolean;
  seek?: Seek;
  onReady: () => void;
  onSecond?: (second: number) => void;
};

export default function FilmPlayer({ film, tall, playing, parked, seek, onReady, onSecond }: FilmPlayerProps) {
  const player = useRef<PlayerRef>(null);
  const { seconds, still } = films[film];
  const { W, H } = tall ? TALL : WIDE;
  const initialFrame = useMemo(() => (parked ? Math.round(still * FPS) : 0), [parked, still]);

  useEffect(() => { onReady(); }, [onReady]);
  useEffect(() => {
    if (playing) player.current?.play();
    else player.current?.pause();
  }, [playing]);
  useEffect(() => {
    const p = player.current;
    if (seek && p) p.seekTo(Math.round((p.isPlaying() ? seek.to : seek.settled) * FPS));
  }, [seek]);
  useEffect(() => {
    const p = player.current;
    if (!p || !onSecond) return;
    const report = ({ detail }: { detail: { frame: number } }) => onSecond(detail.frame / FPS);
    onSecond(p.getCurrentFrame() / FPS);
    p.addEventListener("frameupdate", report);
    return () => p.removeEventListener("frameupdate", report);
  }, [onSecond]);

  return (
    <Player
      ref={player}
      component={compositions[film]}
      durationInFrames={seconds * FPS}
      compositionWidth={W}
      compositionHeight={H}
      fps={FPS}
      initialFrame={initialFrame}
      style={{ width: "100%", height: "100%" }}
      loop
      initiallyMuted
      numberOfSharedAudioTags={0}
      controls={false}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      browserMediaControlsBehavior={{ mode: "do-nothing" }}
      acknowledgeRemotionLicense
    />
  );
}

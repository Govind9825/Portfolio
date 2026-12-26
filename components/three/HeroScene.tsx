"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useSite } from "@/lib/store";
import { NodeGraph } from "./NodeGraph";

type Props = {
  /** false when hero is offscreen → stop the render loop. */
  active: boolean;
  /** reduced motion: draw final layout, no idle animation. */
  still: boolean;
  small: boolean;
  onFail: () => void;
};

/** Quality tiers. PerformanceMonitor steps down; never back up past start. */
const TIERS = [
  { count: 150, bloom: true, dpr: 1.5 },
  { count: 110, bloom: true, dpr: 1.25 },
  { count: 80, bloom: false, dpr: 1 },
];

export default function HeroScene({ active, still, small, onFail }: Props) {
  const scene = useSite((s) => s.scene);
  const [tier, setTier] = useState(small ? 1 : 0);
  const q = TIERS[tier];
  const count = small ? Math.min(q.count, 90) : q.count;

  return (
    <Canvas
      dpr={[1, q.dpr]}
      frameloop={active ? (still ? "demand" : "always") : "never"}
      camera={{ position: [0, 0, 5.6], fov: 42 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden="true"
    >
      <PerformanceMonitor
        flipflops={3}
        // Throttled background tabs report fake low fps; only trust a visible page.
        onDecline={() => {
          if (document.visibilityState === "visible") setTier((t) => Math.min(t + 1, TIERS.length - 1));
        }}
        onFallback={() => {
          if (document.visibilityState === "visible") onFail();
        }}
      >
        <NodeGraph key={count} state={scene} count={count} still={still} />
        {q.bloom && (
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur intensity={0.9} luminanceThreshold={1} luminanceSmoothing={0.2} radius={0.7} />
          </EffectComposer>
        )}
      </PerformanceMonitor>
    </Canvas>
  );
}

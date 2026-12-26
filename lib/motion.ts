import type { Transition } from "framer-motion";

/** Shared motion vocabulary. Use these instead of ad-hoc numbers. */
export const spring = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 } satisfies Transition;
export const softSpring = { type: "spring", stiffness: 120, damping: 24, mass: 1 } satisfies Transition;
/** For smoothing scroll progress: useSpring(scrollYProgress, scrollSpring). */
export const scrollSpring = { stiffness: 140, damping: 32, mass: 0.4, restDelta: 0.0005 };
export const easeApple = [0.32, 0.72, 0, 1] as const;

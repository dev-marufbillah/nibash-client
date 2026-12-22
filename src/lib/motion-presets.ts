import type { Transition, Variants } from "motion/react";

/** One shared easing for the whole site (mirrors the reference's expo-out feel). */
export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const DURATION = {
  fast: 0.45,
  base: 0.7,
  slow: 0.9,
} as const;

export const transitionBase: Transition = {
  duration: DURATION.base,
  ease: EASE_OUT_EXPO,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE_OUT_EXPO, delay: index * 0.08 },
  }),
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export const overlayPanel: Variants = {
  hidden: { clipPath: "inset(0 0 100% 0)" },
  visible: {
    clipPath: "inset(0 0 0% 0)",
    transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO },
  },
  exit: {
    clipPath: "inset(0 0 100% 0)",
    transition: { duration: DURATION.fast, ease: EASE_IN_OUT },
  },
};

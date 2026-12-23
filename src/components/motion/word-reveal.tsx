"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/**
 * Scroll-linked word-by-word opacity reveal (reference-style text fill).
 * Falls back to plain text when the user prefers reduced motion.
 */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.5"],
  });
  const words = text.split(/\s+/).filter(Boolean);

  if (reduce) return <span className={className}>{text}</span>;

  return (
    <span ref={ref} className={className}>
      {words.map((word, index) => {
        const start = index / words.length;
        return (
          <Word key={`${word}-${index}`} progress={scrollYProgress} range={[start, start + 1 / words.length]}>
            {word}
          </Word>
        );
      })}
    </span>
  );
}

"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { WordReveal } from "@/components/motion/word-reveal";
import { commitment } from "@/config/home-content";

function SketchLines() {
  const reduce = useReducedMotion();
  const lines = [
    "M100 14 L170 74 V302",
    "M100 14 L30 74 V302",
    "M30 128 H170",
    "M30 168 H170",
    "M30 208 H170",
    "M30 248 H170",
    "M62 128 V168 M138 128 V168 M62 208 V248 M138 208 V248",
    "M16 302 H184",
    "M44 302 V272 H156 V302",
    "M52 148 h16 M96 148 h16 M132 148 h16 M52 228 h16 M96 228 h16 M132 228 h16",
  ];
  return (
    <svg viewBox="0 0 200 320" className="h-auto w-full max-w-[300px] text-ink/50" fill="none" aria-hidden="true">
      {lines.map((d, index) => (
        <motion.path
          key={d}
          d={d}
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.2, delay: index * 0.14, ease: "easeOut" }}
        />
      ))}
    </svg>
  );
}

export function Commitment({
  headlineLines = commitment.headlineLines,
  body = commitment.body,
}: { headlineLines?: string[]; body?: string } = {}) {
  return (
    <section className="bg-paper text-ink" aria-labelledby="commitment-heading">
      <div className="mx-auto grid max-w-[1680px] items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-36">
        <Reveal className="lg:col-span-4">
          <SketchLines />
        </Reveal>
        <div className="lg:col-span-8">
          <Reveal>
            <p className="text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
              {commitment.label}
            </p>
          </Reveal>
          <h2 id="commitment-heading" className="mt-6 max-w-3xl font-display text-4xl font-light leading-[1.12] md:text-6xl lg:ml-auto lg:text-right">
            {headlineLines.map((line, index) => (
              <Reveal key={line} delay={0.08 + index * 0.1} className="block">
                <span>{line}</span>
              </Reveal>
            ))}
          </h2>
          <Reveal delay={0.25}>
            <p className="mt-7 max-w-2xl text-base leading-relaxed text-ink/70 md:text-lg">
              <WordReveal text={body} />
            </p>
            <Link
              href={commitment.linkHref}
              className="group mt-9 inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:text-bronze"
            >
              {commitment.linkLabel}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

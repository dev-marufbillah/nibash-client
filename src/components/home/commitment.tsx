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
    "M10 150 H190",
    "M30 150 V70 L100 30 L170 70 V150",
    "M55 150 V95 H145 V150",
    "M70 120 H90 M110 120 H130 M70 100 H90 M110 100 H130",
    "M30 150 L55 110",
  ];
  return (
    <svg viewBox="0 0 200 165" className="h-auto w-full max-w-md text-ink/50" fill="none" aria-hidden="true">
      {lines.map((d, index) => (
        <motion.path
          key={d}
          d={d}
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.1, delay: index * 0.18, ease: "easeOut" }}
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
          <h2 id="commitment-heading" className="mt-6 max-w-3xl font-display text-4xl font-light leading-[1.12] md:text-6xl">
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

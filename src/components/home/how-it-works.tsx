"use client";

import Image from "next/image";
import { CalendarCheck2, ClipboardList, KeyRound, Search } from "lucide-react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { heroPoster, homeProperties } from "@/config/home-content";
import { EASE_OUT_EXPO } from "@/lib/motion-presets";

const steps = [
  {
    icon: Search,
    title: "Explore properties",
    text: "Browse published residences, commercial spaces, condominiums and land with photos, complete feature lists and transparent reservation amounts.",
  },
  {
    icon: ClipboardList,
    title: "Submit your visit requirements",
    text: "Pick a date and time slot, add your visitors and any special requirements. No payment is needed to request a site visit.",
  },
  {
    icon: CalendarCheck2,
    title: "Confirm your booking",
    text: "The property manager reviews your request, confirms your slot and prepares everything before you arrive.",
  },
  {
    icon: KeyRound,
    title: "Enjoy your visit",
    text: "Visit in person — and only after your completed visit, pay the fixed reservation amount securely online.",
  },
];

function stepImage(index: number): string {
  return homeProperties[index]?.image || heroPoster;
}

function StackedSteps() {
  return (
    <ol className="grid gap-5 sm:grid-cols-2">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <li
            key={step.title}
            className="group border border-ink/10 bg-white/70 p-6 transition-colors hover:border-bronze"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-pine text-paper">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="font-display text-2xl text-bronze">0{index + 1}</span>
            </div>
            <h3 className="mt-5 font-display text-xl">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/65">{step.text}</p>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Reference-style pinned numbered sequence: on desktop the stage pins
 * while scrolling walks through steps 01–04 over full-bleed photos
 * with a white card. Mobile and reduced-motion users get the stacked
 * card list instead.
 */
export function HowItWorks() {
  const reduce = useReducedMotion();
  const pinRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: pinRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const index = Math.min(steps.length - 1, Math.max(0, Math.floor(value * steps.length)));
    setActive((prev) => (prev === index ? prev : index));
  });

  const activeStep = steps[active];
  const ActiveIcon = activeStep.icon;

  return (
    <section className="bg-paper text-ink" aria-labelledby="how-it-works-heading">
      <div className="mx-auto max-w-[1680px] px-5 pt-20 sm:px-8 md:pt-28 lg:px-12">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          How it works
        </p>
        <h2
          id="how-it-works-heading"
          className="mt-4 max-w-2xl font-display text-4xl leading-[1.12] font-light md:text-5xl"
        >
          From browsing to booking in four simple steps
        </h2>
      </div>

      <div className={reduce ? "mx-auto max-w-[1680px] px-5 py-14 sm:px-8 lg:px-12" : "mx-auto max-w-[1680px] px-5 py-14 sm:px-8 md:hidden lg:px-12"}>
        <StackedSteps />
      </div>

      {!reduce ? (
        <div ref={pinRef} className="relative hidden h-[340vh] bg-ink md:block" aria-hidden="true">
          <div className="sticky top-0 h-screen overflow-hidden">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="absolute inset-0 transition-opacity duration-[900ms] ease-out"
                style={{ opacity: active === index ? 1 : 0 }}
              >
                <Image
                  src={stepImage(index)}
                  alt=""
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-ink/55 via-transparent to-ink/25" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/30" />
              </div>
            ))}

            <p className="absolute bottom-5 left-5 font-display text-[clamp(3.4rem,7vw,6.5rem)] font-light uppercase leading-[0.98] text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.45)] sm:left-8 lg:left-12">
              How it
              <br />
              works
            </p>

            <div className="absolute right-8 top-1/2 w-[360px] max-w-[38vw] -translate-y-1/2 bg-white p-7 text-ink shadow-2xl lg:right-12 lg:w-[400px]">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="text-center"
              >
                <ActiveIcon className="mx-auto h-5 w-5 text-bronze" aria-hidden="true" />
                <p className="mt-3 text-sm tracking-[0.2em]">
                  0{active + 1} <span className="text-ink/35">- 04</span>
                </p>
                <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.22em]">{activeStep.title}</h3>
                <div className="relative mt-5 h-44 overflow-hidden">
                  <Image
                    src={stepImage(active)}
                    alt=""
                    fill
                    sizes="400px"
                    className="object-cover"
                  />
                </div>
                <p className="mx-auto mt-5 max-w-[300px] text-sm leading-relaxed text-ink/65">
                  {activeStep.text}
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

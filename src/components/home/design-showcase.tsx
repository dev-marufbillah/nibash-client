"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { designSlides } from "@/config/home-content";
import { EASE_OUT_EXPO } from "@/lib/motion-presets";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

function SlideCard({ index, active, onSelect }: { index: number; active: boolean; onSelect: (i: number) => void }) {
  const slide = designSlides[index];
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
          {String(index + 1).padStart(2, "0")} — {String(designSlides.length).padStart(2, "0")}
        </p>
        <div className="flex gap-2" role="tablist" aria-label="Design principles">
          {designSlides.map((item, i) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${item.title}`}
              onClick={() => onSelect(i)}
              className={cn(
                "h-8 w-8 rounded-full border text-[10px] font-semibold transition-colors",
                i === index
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/25 text-ink/60 hover:border-bronze hover:text-bronze",
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
      </div>
      <h3 className="mt-5 font-display text-2xl font-normal tracking-[0.06em] uppercase">{slide.title}</h3>
      <div className="relative mt-5 aspect-[16/10] overflow-hidden bg-secondary">
        <Image src={slide.image} alt={slide.alt} fill sizes="(max-width: 1024px) 90vw, 360px" className="object-cover" />
      </div>
      <p className="mt-5 text-sm leading-relaxed text-ink/70">{slide.body}</p>
      <span className="sr-only" aria-hidden={!active} />
    </div>
  );
}

function StackedShowcase() {
  const [active, setActive] = useState(0);
  const slide = designSlides[active];
  return (
    <section className="bg-paper text-ink" aria-labelledby="designs-heading-stacked">
      <div className="mx-auto max-w-[1680px] px-5 py-20 sm:px-8 lg:px-12">
        <Reveal>
          <h2 id="designs-heading-stacked" className="font-display text-4xl font-light uppercase md:text-5xl">
            All Eyes on Designs
          </h2>
        </Reveal>
        <div className="relative mt-8 aspect-[4/5] overflow-hidden bg-secondary sm:aspect-[16/10]">
          <Image src={slide.image} alt={slide.alt} fill sizes="100vw" className="object-cover" priority={active === 0} />
        </div>
        <div className="relative z-10 mt-[-3rem] px-1 sm:px-4">
          <div className="bg-card p-6 shadow-[0_24px_60px_rgba(16,22,19,0.16)] sm:p-8" key={active}>
            <SlideCard index={active} active onSelect={setActive} />
          </div>
        </div>
      </div>
    </section>
  );
}

function PinnedShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(designSlides.length - 1, Math.max(0, Math.floor(value * designSlides.length)));
    setActive((current) => (current === next ? current : next));
  });

  return (
    <section ref={sectionRef} className="relative hidden h-[340vh] bg-ink lg:block" aria-label="All Eyes on Designs">
      <div className="sticky top-0 h-screen overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
            className="absolute inset-0"
          >
            <Image
              src={designSlides[active].image}
              alt={designSlides[active].alt}
              fill
              sizes="100vw"
              priority={active === 0}
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-ink/20" aria-hidden="true" />
        <h2 className="absolute bottom-14 left-12 font-display text-6xl font-light uppercase leading-[1.05] text-paper">
          All Eyes
          <br />
          on Designs
        </h2>
        <div className="absolute right-12 top-1/2 w-[390px] -translate-y-1/2 bg-paper p-8 text-ink shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            >
              <SlideCard index={active} active onSelect={setActive} />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2" aria-hidden="true">
          {designSlides.map((slide, i) => (
            <span
              key={slide.title}
              className={cn("h-1 rounded-full transition-all duration-500", i === active ? "w-10 bg-bronze" : "w-4 bg-paper/50")}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function DesignShowcase() {
  const reduce = useReducedMotion();
  if (reduce) return <StackedShowcase />;
  return (
    <>
      <div className="lg:hidden">
        <StackedShowcase />
      </div>
      <PinnedShowcase />
    </>
  );
}

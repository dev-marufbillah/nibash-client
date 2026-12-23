"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { homeProperties, type HomeProperty } from "@/config/home-content";
import { Reveal } from "@/components/motion/reveal";

export function Launches({ properties = homeProperties }: { properties?: HomeProperty[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [progress, setProgress] = useState(0);

  const updateProgress = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  }, []);

  const scrollBy = useCallback(
    (direction: 1 | -1) => {
      const el = trackRef.current;
      if (!el) return;
      const amount = Math.min(460, el.clientWidth * 0.85) * direction;
      el.scrollBy({ left: amount, behavior: reduce ? "auto" : "smooth" });
    },
    [reduce],
  );

  return (
    <section className="overflow-hidden bg-paper text-ink" aria-labelledby="launches-heading">
      <div className="mx-auto max-w-[1680px] px-5 pt-24 sm:px-8 lg:px-12 lg:pt-32">
        <Reveal>
          <h2
            id="launches-heading"
            className="text-center font-display text-4xl font-light tracking-[0.08em] uppercase md:text-6xl"
          >
            Latest Launches
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-8 flex items-center justify-between gap-4">
            <p className="text-[11px] font-semibold tracking-[0.3em] text-ink/50 uppercase">
              {properties.length} featured projects
            </p>
            <div className="flex items-center gap-3">
              <Link
                href="/properties"
                className="mr-2 hidden text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:text-bronze sm:inline"
              >
                View all properties
              </Link>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.15} y={36}>
        <div className="relative mt-10">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Show previous projects"
            className="absolute left-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/35 text-paper backdrop-blur transition-colors hover:bg-ink/65 sm:inline-flex lg:left-6"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Show next projects"
            className="absolute right-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/35 text-paper backdrop-blur transition-colors hover:bg-ink/65 sm:inline-flex lg:right-6"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <div
          ref={trackRef}
          onScroll={updateProgress}
          className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-12"
          tabIndex={0}
          aria-label="Latest project launches, horizontally scrollable"
        >
          {properties.map((property, index) => (
            <motion.article
              key={property.id}
              initial={
                reduce
                  ? false
                  : {
                      opacity: 0,
                      x: index % 2 === 0 ? -84 : 84,
                      y: 56,
                      rotateX: 16,
                      transformPerspective: 1000,
                    }
              }
              whileInView={{ opacity: 1, x: 0, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      stiffness: 110,
                      damping: 19,
                      mass: 0.7,
                      delay: (index % 3) * 0.07,
                    }
              }
              style={{ transformOrigin: "50% 100%" }}
              className="w-[80%] shrink-0 snap-start sm:w-[400px] lg:w-[440px]"
            >
              <Link
                prefetch={false}
                href={`/properties/${property.categorySlug}/${property.id}`}
                className="group block"
                aria-label={`${property.name}, ${property.categoryLabel}, ${property.area}, ${property.city}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
                  <Image
                    src={property.image}
                    alt={`${property.name} in ${property.area}`}
                    fill
                    sizes="(max-width: 640px) 80vw, 440px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-semibold tracking-[0.42em] text-paper uppercase [text-shadow:0_1px_12px_rgba(0,0,0,0.65)] [writing-mode:vertical-rl]">
                    {property.categoryLabel}
                  </span>
                </div>
                <div className="pt-5">
                  <h3 className="font-display text-xl font-normal uppercase tracking-[0.18em] md:text-2xl">
                    {property.name}
                  </h3>
                  <p className="mt-2 text-[13px] uppercase tracking-[0.14em] text-ink/55">
                    {property.area} — {property.city}
                  </p>
                </div>
              </Link>
            </motion.article>
          ))}
          </div>
        </div>
      </Reveal>

      <div className="mx-auto max-w-[1680px] px-5 pb-24 sm:px-8 lg:px-12 lg:pb-32" aria-hidden="true">
        <div className="mt-4 h-px w-full bg-ink/15">
          <div
            className="h-full origin-left bg-bronze transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${0.06 + progress * 0.94})` }}
          />
        </div>
      </div>
    </section>
  );
}

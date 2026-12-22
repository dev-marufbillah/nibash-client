"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { homeProperties, type HomeProperty } from "@/config/home-content";
import { EASE_OUT_EXPO } from "@/lib/motion-presets";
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
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                aria-label="Show previous projects"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-bronze hover:text-bronze"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                aria-label="Show next projects"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-bronze hover:text-bronze"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.15} y={36}>
        <div
          ref={trackRef}
          onScroll={updateProgress}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-12"
          tabIndex={0}
          aria-label="Latest project launches, horizontally scrollable"
        >
          {properties.map((property, index) => (
            <motion.article
              key={property.id}
              initial={reduce ? false : { opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: (index % 3) * 0.08 }}
              className="w-[80%] shrink-0 snap-start sm:w-[400px] lg:w-[440px]"
            >
              <Link
                prefetch={false}
                href={`/properties/${property.categorySlug}/${property.id}`}
                className="group block"
                aria-label={`${property.name}, ${property.categoryLabel}, ${property.area}, ${property.city}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
                  <Image
                    src={property.image}
                    alt={`${property.name} in ${property.area}`}
                    fill
                    sizes="(max-width: 640px) 80vw, 440px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-semibold tracking-[0.4em] text-paper uppercase [writing-mode:vertical-rl]">
                    {property.categoryLabel}
                  </span>
                  <span className="absolute left-4 top-4 bg-ink/70 px-3 py-1.5 text-[10px] font-semibold tracking-[0.24em] text-paper uppercase backdrop-blur">
                    {property.status}
                  </span>
                  <span className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink opacity-0 transition-all duration-300 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 pt-5">
                  <div>
                    <h3 className="font-display text-xl font-normal tracking-wide uppercase md:text-2xl">
                      {property.name}
                    </h3>
                    <p className="mt-2 flex items-center gap-2 text-sm text-ink/60">
                      <MapPin className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                      {property.area}, {property.city}
                    </p>
                  </div>
                  <span className="mt-1 shrink-0 text-[10px] font-semibold tracking-[0.28em] text-bronze uppercase">
                    {property.categoryLabel}
                  </span>
                </div>
              </Link>
            </motion.article>
          ))}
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

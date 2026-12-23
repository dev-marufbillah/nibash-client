"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { Reveal } from "@/components/motion/reveal";
import { brandConfig } from "@/config/brand";
import { heroLines, heroPoster, heroVideoUrl } from "@/config/home-content";

/**
 * Full-screen hero with a scroll-scrubbed media sequence (reference
 * pattern): the section pins while scrolling drives the Site Content
 * video (or a slow poster zoom when no video is uploaded). With
 * reduced motion it behaves like a plain static hero.
 */
export function Hero({
  eyebrow = brandConfig.hero.eyebrow,
  headlineLines = heroLines,
  subline = brandConfig.hero.subline,
}: { eyebrow?: string; headlineLines?: string[]; subline?: string } = {}) {
  const brand = brandConfig;
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const scrub = !reduce;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.22]);
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  const stripOpacity = useTransform(scrollYProgress, [0, 0.16, 0.28], [1, 1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration === 0) return;
    const target = Math.min(Math.max(value, 0), 1) * (video.duration - 0.05);
    if (Math.abs(video.currentTime - target) > 0.04) {
      try {
        video.currentTime = target;
      } catch {
        /* seek can throw before metadata is ready — next frame retries */
      }
    }
  });

  return (
    <section
      ref={sectionRef}
      className={scrub ? "relative h-[280svh] bg-ink" : "relative bg-ink"}
      aria-label={`${brand.name} introduction`}
    >
      <div
        className={
          scrub
            ? "sticky top-0 flex h-svh flex-col justify-end overflow-hidden text-paper"
            : "relative flex min-h-svh flex-col justify-end overflow-hidden text-paper"
        }
      >
        <motion.div
          className="absolute inset-0 will-change-transform"
          style={scrub ? { scale: mediaScale, y: mediaY } : undefined}
        >
          {heroVideoUrl ? (
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={heroVideoUrl}
              poster={heroPoster}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
            />
          ) : (
            <Image
              src={heroPoster}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/45" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-[1680px] px-5 pb-14 pt-44 sm:px-8 md:pb-20 lg:px-12">
          <Reveal>
            <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
              <span className="h-px w-12 bg-bronze" aria-hidden="true" />
              {eyebrow}
            </p>
          </Reveal>
          <h1 className="mt-7 max-w-5xl font-display text-hero font-light uppercase leading-[1.04] tracking-[0.02em]">
            {headlineLines.map((line, index) => (
              <Reveal key={line} delay={0.08 + index * 0.1} className="block">
                <span>{line}</span>
              </Reveal>
            ))}
          </h1>
          <Reveal delay={0.35}>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-paper/75 md:text-lg">
              {subline}
            </p>
          </Reveal>
          <Reveal delay={0.45}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/properties"
                className="group inline-flex items-center gap-3 bg-paper px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-ink uppercase transition-colors hover:bg-bronze"
              >
                Explore Properties
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 border border-paper/50 px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
              >
                Become a Property Partner
              </Link>
            </div>
          </Reveal>
          <motion.div style={scrub ? { opacity: stripOpacity } : undefined}>
            <Reveal delay={0.55}>
              <div className="mt-14 grid gap-4 border-t border-paper/20 pt-6 text-sm text-paper/70 sm:grid-cols-3">
                <a href={brand.phoneHref} className="flex items-center gap-3 transition-colors hover:text-bronze">
                  <Phone className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" /> {brand.phoneDisplay}
                </a>
                <a href={`mailto:${brand.email}`} className="flex items-center gap-3 transition-colors hover:text-bronze">
                  <Mail className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" /> {brand.email}
                </a>
                <p className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" /> {brand.address}
                </p>
              </div>
            </Reveal>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

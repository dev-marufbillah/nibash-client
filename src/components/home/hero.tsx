"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { Reveal } from "@/components/motion/reveal";
import { brandConfig } from "@/config/brand";
import {
  heroJourneySlides,
  heroLines,
  heroPoster,
  heroVideoUrl,
} from "@/config/home-content";

/**
 * Scroll-driven "step inside" hero (Motion `useScroll`/`useSpring`/
 * `useTransform` pattern, transformed/opacity only):
 *   1. exterior wide shot zooms toward the entrance,
 *   2. a dark gate pass-through (doorway frame + black wipe),
 *   3. three interior scenes crossfade, each slowly zooming,
 *   4. pull back out to the full building, then the headline lands.
 * All media comes from Site Content / home config — an uploaded hero
 * video scrubs through the opening zoom, the poster closes the pull-back.
 * With reduced motion it behaves like a plain static hero.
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
  // Soften the raw scroll position so every scene moves like a camera dolly.
  const progress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    mass: 0.35,
    restDelta: 0.0005,
  });

  // 1 · Exterior: wide shot pushes in toward the entrance.
  const exteriorScale = useTransform(progress, [0, 0.28], [1.08, 2.55]);
  const exteriorOpacity = useTransform(progress, [0.26, 0.34], [1, 0]);
  // Gate pass-through: doorway frame grows past the camera, ink wipe peaks.
  const gateFrameScale = useTransform(progress, [0.16, 0.34], [0.72, 1.45]);
  const gateFrameOpacity = useTransform(progress, [0.16, 0.25, 0.34], [0, 0.55, 0]);
  const gateOpacity = useTransform(progress, [0.24, 0.33, 0.41], [0, 1, 0]);
  // 2 · Interior tour: each scene fades in, slow zoom-out, fades on.
  const scene1Opacity = useTransform(progress, [0.33, 0.405, 0.475, 0.53], [0, 1, 1, 0]);
  const scene1Scale = useTransform(progress, [0.33, 0.53], [1.32, 1.06]);
  const scene2Opacity = useTransform(progress, [0.505, 0.58, 0.645, 0.7], [0, 1, 1, 0]);
  const scene2Scale = useTransform(progress, [0.505, 0.7], [1.32, 1.06]);
  const scene3Opacity = useTransform(progress, [0.675, 0.75, 0.795, 0.85], [0, 1, 1, 0]);
  const scene3Scale = useTransform(progress, [0.675, 0.85], [1.32, 1.05]);
  const sceneOpacities = [scene1Opacity, scene2Opacity, scene3Opacity];
  const sceneScales = [scene1Scale, scene2Scale, scene3Scale];
  // 3 · Pull back out: the whole building returns, headline lands last.
  const finalOpacity = useTransform(progress, [0.815, 0.89], [0, 1]);
  const finalScale = useTransform(progress, [0.815, 1], [2.2, 1.12]);
  const contentOpacity = useTransform(progress, [0.855, 0.95], [0, 1]);
  const contentY = useTransform(progress, [0.855, 0.95], [44, 0]);
  const cueOpacity = useTransform(progress, [0, 0.07], [1, 0]);

  // The uploaded hero video (when present) scrubs across the opening zoom.
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration === 0) return;
    const gateProgress = Math.min(Math.max(value / 0.3, 0), 1);
    const target = gateProgress * (video.duration - 0.05);
    if (Math.abs(video.currentTime - target) > 0.04) {
      try {
        video.currentTime = target;
      } catch {
        /* seek can throw before metadata is ready — next frame retries */
      }
    }
  });

  const heroCopy = (
    <>
      <Reveal>
        <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
          <span className="h-px w-12 bg-bronze" aria-hidden="true" />
          {eyebrow}
        </p>
      </Reveal>
      <h1 className="mt-7 max-w-5xl text-paper/90 font-display text-hero font-light uppercase leading-[1.04] tracking-[0.02em]">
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
    </>
  );

  const gradients = (
    <>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/30" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent" aria-hidden="true" />
    </>
  );

  if (!scrub) {
    return (
      <section className="relative bg-ink" aria-label={`${brand.name} introduction`}>
        <div className="relative flex min-h-svh flex-col justify-end overflow-hidden text-paper">
          <div className="absolute inset-0 brightness-[0.82]">
            {heroVideoUrl ? (
              <video
                className="h-full w-full object-cover"
                src={heroVideoUrl}
                poster={heroPoster}
                muted
                playsInline
                preload="metadata"
                aria-hidden="true"
              />
            ) : (
              <Image src={heroPoster} alt="" fill priority sizes="100vw" className="object-cover" />
            )}
          </div>
          <div className="absolute inset-0 bg-ink/20" aria-hidden="true" />
          {gradients}
          <div className="relative mx-auto w-full max-w-[1680px] px-5 pb-14 pt-44 sm:px-8 md:pb-20 lg:px-12">
            {heroCopy}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative h-[380svh] bg-ink lg:h-[460svh]"
      aria-label={`${brand.name} introduction`}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-end overflow-hidden text-paper">
        {/* 1 · Exterior approach */}
        <motion.div
          className="absolute inset-0 brightness-[0.9] will-change-transform"
          style={{
            scale: exteriorScale,
            opacity: exteriorOpacity,
            transformOrigin: "50% 62%",
          }}
          aria-hidden="true"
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
            <Image src={heroPoster} alt="" fill priority sizes="100vw" className="object-cover" />
          )}
        </motion.div>

        {/* 2 · Interior tour scenes */}
        {heroJourneySlides.map((scene, index) => (
          <motion.div
            key={scene.label}
            className="absolute inset-0 brightness-[0.95] will-change-transform"
            style={{ opacity: sceneOpacities[index], scale: sceneScales[index] }}
            aria-hidden="true"
          >
            <Image src={scene.image} alt="" fill sizes="100vw" className="object-cover" />
          </motion.div>
        ))}

        {/* 3 · Pull-back: the whole building again */}
        <motion.div
          className="absolute inset-0 brightness-[0.85] will-change-transform"
          style={{ opacity: finalOpacity, scale: finalScale, transformOrigin: "50% 58%" }}
          aria-hidden="true"
        >
          <Image src={heroPoster} alt="" fill sizes="100vw" className="object-cover" />
        </motion.div>

        {/* Gate pass-through: doorway frame + ink wipe */}
        <motion.div
          className="pointer-events-none absolute inset-[10%] border border-paper/50 will-change-transform"
          style={{ scale: gateFrameScale, opacity: gateFrameOpacity }}
          aria-hidden="true"
        />
        <motion.div
          className="pointer-events-none absolute inset-0 bg-ink will-change-opacity"
          style={{ opacity: gateOpacity }}
          aria-hidden="true"
        />

        {gradients}

        {/* Interior scene labels */}
        {heroJourneySlides.map((scene, index) => (
          <motion.p
            key={scene.label}
            className="absolute bottom-36 left-5 flex items-center gap-3 text-[11px] font-semibold tracking-[0.34em] text-paper/90 uppercase sm:left-8 lg:left-12"
            style={{ opacity: sceneOpacities[index] }}
            aria-hidden="true"
          >
            <span className="text-bronze">0{index + 1}</span>
            <span className="h-px w-10 bg-bronze" aria-hidden="true" />
            {scene.label}
          </motion.p>
        ))}

        {/* Scroll cue — invites the tour, gone once scrolling starts */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-2"
          style={{ opacity: cueOpacity }}
          aria-hidden="true"
        >
          <span className="text-[10px] font-semibold tracking-[0.34em] text-paper/70 uppercase">
            Scroll to step inside
          </span>
          <span className="h-8 w-px bg-gradient-to-b from-paper/70 to-transparent" />
        </motion.div>

        <motion.div
          className="relative mx-auto w-full max-w-[1680px] px-5 pb-14 pt-44 sm:px-8 md:pb-20 lg:px-12"
          style={{ opacity: contentOpacity, y: contentY }}
        >
          {heroCopy}
        </motion.div>
      </div>
    </section>
  );
}

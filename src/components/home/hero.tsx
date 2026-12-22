import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { brandConfig } from "@/config/brand";
import { heroLines, heroPoster, heroVideoUrl } from "@/config/home-content";

/**
 * Full-screen hero. Uses the Site Content video when one is uploaded
 * (Phase 5); until then a poster photo with a slow cinematic zoom.
 */
export function Hero({
  eyebrow = brandConfig.hero.eyebrow,
  headlineLines = heroLines,
  subline = brandConfig.hero.subline,
}: { eyebrow?: string; headlineLines?: string[]; subline?: string } = {}) {
  const brand = brandConfig;
  return (
    <section className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-ink text-paper" aria-label={`${brand.name} introduction`}>
      <div className="absolute inset-0">
        {heroVideoUrl ? (
          <video
            className="hero-zoom h-full w-full object-cover"
            src={heroVideoUrl}
            poster={heroPoster}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          />
        ) : (
          <Image
            src={heroPoster}
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-zoom object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/45" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" aria-hidden="true" />
      </div>

      <div className="relative mx-auto w-full max-w-[1680px] px-5 pb-14 pt-44 sm:px-8 md:pb-20 lg:px-12">
        <Reveal>
          <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
            <span className="h-px w-12 bg-bronze" aria-hidden="true" />
            {eyebrow}
          </p>
        </Reveal>
        <h1 className="mt-7 max-w-4xl font-display text-[44px] font-light leading-[1.05] sm:text-6xl lg:text-8xl">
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
              href={brand.hero.featuredHref}
              className="group inline-flex items-center gap-3 bg-paper px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-ink uppercase transition-colors hover:bg-bronze"
            >
              {brand.hero.featuredLabel}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 border border-paper/50 px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              Plan your visit
            </Link>
          </div>
        </Reveal>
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
      </div>
    </section>
  );
}

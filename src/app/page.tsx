import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Reveal } from "@/components/motion/reveal";
import { brandConfig, categories } from "@/config/brand";

export default function HomePage() {
  const brand = brandConfig;
  return (
    <div id="top" className="bg-ink text-paper">
      <section className="relative flex min-h-svh flex-col justify-end overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 78% 18%, rgba(176,141,87,0.28), transparent 38%), radial-gradient(circle at 12% 85%, rgba(21,53,43,0.9), transparent 55%), linear-gradient(180deg, #16201b 0%, #101613 62%, #0b0f0d 100%)",
          }}
        />
        <LogoMark
          tone="light"
          className="pointer-events-none absolute -right-16 top-24 h-[58vh] w-[58vh] opacity-[0.13] md:-right-8"
        />
        <div className="relative mx-auto w-full max-w-[1680px] px-5 pb-16 pt-40 sm:px-8 md:pb-24 lg:px-12">
          <Reveal>
            <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
              <span className="h-px w-12 bg-bronze" aria-hidden />
              {brand.hero.eyebrow}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-7 max-w-4xl font-display text-5xl font-light leading-[1.04] sm:text-6xl lg:text-8xl">
              {brand.hero.headline}
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-paper/70 md:text-lg">
              {brand.hero.subline}
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={brand.hero.featuredHref}
                className="group inline-flex items-center gap-3 bg-paper px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-ink uppercase transition-colors hover:bg-bronze"
              >
                {brand.hero.featuredLabel}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 border border-paper/40 px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
              >
                Plan your visit
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.4}>
            <div className="mt-16 grid gap-5 border-t border-paper/15 pt-7 text-sm text-paper/65 md:grid-cols-3">
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-bronze" aria-hidden /> {brand.phoneDisplay}
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-bronze" aria-hidden /> {brand.email}
              </p>
              <p className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-bronze" aria-hidden /> {brand.address}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-paper text-ink">
        <div className="mx-auto grid max-w-[1680px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-32">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
                Our commitment
              </p>
              <h2 className="mt-5 font-display text-4xl font-light leading-tight md:text-5xl">
                Quiet buildings, carefully made.
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <p className="max-w-2xl text-lg leading-relaxed text-ink/70">
                We develop homes and workplaces with honest materials, patient detailing and
                daylight at the centre of every plan. Sample copy — editable from Site Content.
              </p>
              <Link
                href="/the-brand"
                className="group mt-8 inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:text-bronze"
              >
                Learn more
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
            </Reveal>
            <div className="mt-14 grid gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category, index) => (
                <Reveal key={category.slug} delay={index * 0.08} className="bg-paper">
                  <Link
                    href={`/properties/${category.slug}`}
                    className="group flex h-full min-h-40 flex-col justify-between p-6 transition-colors hover:bg-secondary"
                  >
                    <ArrowUpRight className="h-5 w-5 text-bronze transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                    <span className="font-display text-2xl font-light">{category.label}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

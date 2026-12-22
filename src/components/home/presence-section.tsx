"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import { mapPoints, type MapPoint } from "@/config/home-content";
import { Reveal } from "@/components/motion/reveal";

const PresenceMap = dynamic(() => import("./presence-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-secondary text-sm text-ink/60">
      Loading map…
    </div>
  ),
});

export function PresenceSection({ points = mapPoints }: { points?: MapPoint[] }) {
  return (
    <section className="bg-paper text-ink" aria-labelledby="presence-heading">
      <div className="mx-auto max-w-[1680px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <Reveal>
          <h2 id="presence-heading" className="text-center font-display text-4xl font-light uppercase md:text-6xl">
            Our Presence
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-5 max-w-xl text-center text-base leading-relaxed text-ink/65">
            Every published project appears here. Explore the map, then open a project to plan your visit.
          </p>
        </Reveal>
        <Reveal delay={0.18} y={36}>
          <div className="relative mt-12 h-[420px] overflow-hidden border border-ink/10 bg-secondary md:h-[540px]">
            <PresenceMap points={points} />
          </div>
        </Reveal>
        <Reveal delay={0.25}>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink/65">
            {points.length === 0 ? (
              <li className="text-sm text-ink/55">No published project locations yet.</li>
            ) : null}
            {points.map((point) => (
              <li key={point.name} className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-ink">{point.area}</strong> — {point.city}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

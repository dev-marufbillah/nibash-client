import {
  Armchair,
  Compass,
  HardHat,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

interface PartnerTile {
  name: string;
  role: string;
  description: string;
  Icon: LucideIcon;
}

const tiles: PartnerTile[] = [
  {
    name: "Atelier Interiors",
    role: "Interior Design Partner",
    description: "Bespoke homes and workspaces, finished in warm natural materials.",
    Icon: Armchair,
  },
  {
    name: "CarePoint Facilities",
    role: "Facility Maintenance Partner",
    description: "Day-to-day building care, repairs and resident support, year-round.",
    Icon: Wrench,
  },
  {
    name: "BuildSure Construction",
    role: "Construction Partner",
    description: "Careful site delivery with transparent progress reporting.",
    Icon: HardHat,
  },
  {
    name: "Neighborly Services",
    role: "Property Support Partner",
    description: "Move-in help, concierge support and community upkeep.",
    Icon: ShieldCheck,
  },
  {
    name: "Pristine Care",
    role: "Cleaning & Upkeep Partner",
    description: "Specialist cleaning for lobbies, amenities and shared spaces.",
    Icon: Sparkles,
  },
  {
    name: "NorthLand Advisory",
    role: "Land Development Partner",
    description: "Feasibility, planning and development guidance for landowners.",
    Icon: Compass,
  },
];

export function ServicesPartners() {
  return (
    <section className="bg-paper text-ink" aria-labelledby="services-heading">
      <div className="mx-auto max-w-[1680px] px-5 pb-24 sm:px-8 lg:px-12 lg:pb-36">
        <Reveal>
          <h2 id="services-heading" className="font-display text-4xl font-light uppercase md:text-5xl">
            Our Services and Partners
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/65">
            Trusted local specialists we work with to design, build and care for every address.
            Sample partner names — replaceable in Site Content.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile, index) => (
            <Reveal key={tile.name} delay={(index % 3) * 0.08} className="bg-paper">
              <article className="group relative flex h-full min-h-52 flex-col items-center justify-center overflow-hidden bg-paper p-8 text-center">
                <span
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: "radial-gradient(circle at 50% 55%, rgba(176,141,87,0.22), transparent 65%)" }}
                  aria-hidden="true"
                />
                <tile.Icon className="relative h-7 w-7 text-ink/35 transition-all duration-300 group-hover:-translate-y-1 group-hover:text-bronze" aria-hidden="true" strokeWidth={1.5} />
                <h3 className="relative mt-4 font-display text-xl font-normal uppercase tracking-[0.16em]">{tile.name}</h3>
                <p className="relative mt-2 text-[10px] font-semibold tracking-[0.26em] text-bronze uppercase">{tile.role}</p>
                <p className="relative mt-3 max-w-[280px] text-[13px] leading-relaxed text-ink/55">{tile.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

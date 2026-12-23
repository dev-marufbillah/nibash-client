import { ArrowRight, Building2, Home, Landmark, Warehouse } from "lucide-react";
import Link from "next/link";

const categories = [
  {
    slug: "residential",
    label: "Residential",
    description: "Homes and apartments for everyday living.",
    icon: Home,
  },
  {
    slug: "commercial",
    label: "Commercial",
    description: "Offices, retail and business spaces.",
    icon: Building2,
  },
  {
    slug: "condominium",
    label: "Condominium",
    description: "Serviced condominium living with shared amenities.",
    icon: Warehouse,
  },
  {
    slug: "land",
    label: "Land",
    description: "Plots and land for building your next chapter.",
    icon: Landmark,
  },
];

export function CategoriesShowcase() {
  return (
    <section className="bg-paper text-ink" aria-labelledby="categories-heading">
      <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
              Popular categories
            </p>
            <h2
              id="categories-heading"
              className="mt-4 font-display text-4xl leading-[1.12] font-light md:text-5xl"
            >
              Find the space that fits your life
            </h2>
          </div>
          <Link
            href="/properties"
            className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-ink uppercase transition-colors hover:text-bronze"
          >
            View all properties
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.slug}
                href={`/properties/${category.slug}`}
                className="group rounded-3xl border border-ink/10 bg-white/70 p-6 transition-colors hover:border-bronze"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper transition-colors group-hover:bg-pine">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-2xl">{category.label}</h3>
                <p className="mt-2 min-h-10 text-sm leading-relaxed text-ink/65">
                  {category.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-bronze uppercase">
                  Browse projects
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { BedDouble, MapPin, Ruler } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PropertyCardActions } from "@/components/properties/property-card-actions";
import type { Property } from "@/lib/properties";

export function PropertyCard({ property }: { property: Property }) {
  const meta: string[] = [];
  if (property.beds) meta.push(`${property.beds} bed${property.beds > 1 ? "s" : ""}`);
  if (property.sizeSqft) meta.push(`${property.sizeSqft.toLocaleString("en-US")} sq ft`);

  const href = `/properties/${property.categorySlug}/${property.id}`;
  return (
    <article className="group relative block">
      <PropertyCardActions property={property} />
      <Link
        href={href}
        className="block"
        aria-label={`${property.name}, ${property.categoryLabel}, ${property.area}, ${property.city}`}
      >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {property.image ? (
          <Image
            src={property.image}
            alt={`${property.name} in ${property.area}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : null}
        {property.status ? (
          <span className="absolute left-4 top-4 bg-ink/70 px-3 py-1.5 text-[10px] font-semibold tracking-[0.24em] text-paper uppercase backdrop-blur">
            {property.status}
          </span>
        ) : null}
      </div>
      <div className="pt-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-xl font-normal tracking-wide uppercase md:text-2xl">
            {property.name}
          </h3>
          <span className="mt-1 shrink-0 text-[10px] font-semibold tracking-[0.28em] text-bronze uppercase">
            {property.categoryLabel}
          </span>
        </div>
        <p className="mt-2 flex items-center gap-2 text-sm text-ink/60">
          <MapPin className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
          {property.area}, {property.city}
        </p>
        {meta.length > 0 ? (
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/55">
            {property.beds ? (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 text-bronze" aria-hidden="true" />
                {meta[0]}
              </span>
            ) : null}
            {property.sizeSqft ? (
              <span className="inline-flex items-center gap-1.5">
                <Ruler className="h-4 w-4 text-bronze" aria-hidden="true" />
                {property.sizeSqft.toLocaleString("en-US")} sq ft
              </span>
            ) : null}
          </p>
        ) : null}
      </div>
      </Link>
    </article>
  );
}

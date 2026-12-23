import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  ChevronRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { PropertyCard } from "@/components/properties/property-card";
import { BookVisitForm } from "@/components/properties/book-visit-form";
import { PropertyCardActions } from "@/components/properties/property-card-actions";
import { RecentlyViewedRecorder } from "@/components/properties/recently-viewed-recorder";
import { RecentlyViewedRail } from "@/components/properties/recently-viewed-rail";
import { getProperties, getProperty, type Property } from "@/lib/properties";

type Params = Promise<{ category: string; id: string }>;

// Real-time DB data: render this dynamic route on demand (Cache Components).
export const instant = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category, id } = await params;
  const property = await getProperty(category, id);
  // NOTE: no notFound() here — with Cache Components streaming the response
  // status is already sent by metadata time. The page body below calls
  // notFound() on this blocking (instant=false) route, which sets a real
  // HTTP 404.
  if (!property) {
    return {
      title: "Property not found",
      description: "This property could not be found on Nibash Estates.",
    };
  }
  return {
    title: property.name,
    description:
      property.description?.slice(0, 160) ||
      `${property.name} — ${property.categoryLabel} in ${property.area}, ${property.city}.`,
  };
}

function specRows(property: Property): Array<[string, string]> {
  const rows: Array<[string, string | null]> = [
    ["Category", property.categoryLabel],
    ["Status", property.status],
    ["Location", `${property.area}, ${property.city}`],
    ["Address", property.address || null],
    ["Bedrooms", property.beds ? String(property.beds) : null],
    ["Bathrooms", property.baths ? String(property.baths) : null],
    ["Size", property.sizeSqft ? `${property.sizeSqft.toLocaleString("en-US")} sq ft` : null],
    ["Price", property.priceText || null],
    ["Managed by", property.managerName || null],
  ];
  return rows.filter((row): row is [string, string] => Boolean(row[1]));
}

export default async function PropertyDetailPage({ params }: { params: Params }) {
  await connection();
  const { category, id } = await params;
  const property = await getProperty(category, id);
  if (!property) notFound();

  const related = (await getProperties({ category: property.categorySlug, limit: 4 })).properties
    .filter((item) => item.id !== property.id)
    .slice(0, 3);

  const images = property.images.length > 0 ? property.images : property.image ? [property.image] : [];
  const specs = specRows(property);

  return (
    <article className="bg-paper text-ink">
      <div className="mx-auto max-w-[1400px] px-5 pt-32 pb-24 sm:px-8 lg:px-12 lg:pt-40 lg:pb-32">
        <Link
          href="/properties"
          className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:text-bronze"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All properties
        </Link>

        <nav aria-label="Breadcrumb" className="mt-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs tracking-[0.14em] text-ink/50 uppercase">
            <li>
              <Link href="/" className="transition-colors hover:text-bronze">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link href="/properties" className="transition-colors hover:text-bronze">
                Properties
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link
                href={`/properties/${property.categorySlug}`}
                className="transition-colors hover:text-bronze"
              >
                {property.categoryLabel}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li aria-current="page" className="text-ink">
              {property.name}
            </li>
          </ol>
        </nav>

        <div className="mt-8 flex flex-wrap items-start justify-between gap-6">
          <div>
            <h1 className="font-display text-4xl font-light tracking-[0.04em] uppercase md:text-6xl">
              {property.name}
            </h1>
            <p className="mt-4 flex items-center gap-2 text-base text-ink/65">
              <MapPin className="h-4 w-4 text-bronze" aria-hidden="true" />
              {property.area}, {property.city}
              {property.status ? (
                <span className="ml-3 bg-ink px-3 py-1 text-[10px] font-semibold tracking-[0.24em] text-paper uppercase">
                  {property.status}
                </span>
              ) : null}
            </p>
          </div>
          {(property.beds || property.baths || property.sizeSqft) && (
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/65">
              {property.beds ? (
                <span className="inline-flex items-center gap-2">
                  <BedDouble className="h-4 w-4 text-bronze" aria-hidden="true" />
                  {property.beds} bedrooms
                </span>
              ) : null}
              {property.baths ? (
                <span className="inline-flex items-center gap-2">
                  <Bath className="h-4 w-4 text-bronze" aria-hidden="true" />
                  {property.baths} bathrooms
                </span>
              ) : null}
              {property.sizeSqft ? (
                <span className="inline-flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-bronze" aria-hidden="true" />
                  {property.sizeSqft.toLocaleString("en-US")} sq ft
                </span>
              ) : null}
            </div>
          )}
        </div>

        {images.length > 0 ? (
          <div className="mt-10">
            <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
              <Image
                src={images[0]}
                alt={`${property.name} in ${property.area}, ${property.city}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1400px"
                className="object-cover"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-semibold tracking-[0.4em] text-paper uppercase [writing-mode:vertical-rl]">
                {property.categoryLabel}
              </span>
            </div>
            {images.length > 1 ? (
              <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
                {images.slice(1, 3).map((src, index) => (
                  <div key={src} className="relative aspect-[4/3] overflow-hidden bg-secondary">
                    <Image
                      src={src}
                      alt={`${property.name} view ${index + 2}`}
                      fill
                      sizes="(max-width: 768px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div>
            <h2 className="font-display text-2xl tracking-[0.06em] uppercase md:text-3xl">
              Overview
            </h2>
            <p className="mt-5 max-w-none text-base leading-relaxed text-ink/70">
              {property.description ||
                `${property.name} is a ${property.categoryLabel} project in ${property.area}, ${property.city}. Our team can share plans, availability and visit slots on request.`}
            </p>

            {property.features.length > 0 ? (
              <>
                <h3 className="mt-10 font-display text-xl tracking-[0.06em] uppercase">
                  Included features
                </h3>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {property.features.map((feature) => (
                    <li key={feature.name} className="border border-ink/10 bg-white/70 p-5">
                      {feature.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={feature.image}
                          alt={feature.name}
                          loading="lazy"
                          className="mb-4 h-36 w-full object-cover"
                        />
                      ) : null}
                      {feature.category ? (
                        <p className="text-[10px] font-semibold tracking-[0.28em] text-bronze uppercase">
                          {feature.category}
                        </p>
                      ) : null}
                      <h4 className="mt-1 font-display text-lg">{feature.name}</h4>
                      {feature.description ? (
                        <p className="mt-1 text-sm leading-relaxed text-ink/65">{feature.description}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : property.amenities.length > 0 ? (
              <>
                <h3 className="mt-10 font-display text-xl tracking-[0.06em] uppercase">
                  Amenities
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (
                    <li
                      key={amenity}
                      className="border border-ink/20 px-3 py-1.5 text-sm text-ink/70"
                    >
                      {amenity}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            <div className="mt-12 flex flex-wrap gap-3">
              <a
                href={brandConfig.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp us
              </a>
              <a
                href={brandConfig.phoneHref}
                className="inline-flex items-center gap-2 border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {brandConfig.phoneDisplay}
              </a>
              <a
                href={`mailto:${brandConfig.email}?subject=${encodeURIComponent(`Enquiry: ${property.name}`)}`}
                className="inline-flex items-center gap-2 border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email enquiry
              </a>
            </div>
          </div>

          <aside aria-label={`${property.name} details`} className="h-fit border border-ink/10 p-6">
            <h3 className="font-display text-xl tracking-[0.06em] uppercase">Project facts</h3>
            <dl className="mt-5 divide-y divide-ink/10">
              {specs.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-6 py-3">
                  <dt className="text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase">
                    {label}
                  </dt>
                  <dd className="text-right text-sm font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <RecentlyViewedRecorder
          slug={property.slug}
          name={property.name}
          categorySlug={property.categorySlug}
          area={property.area}
          city={property.city}
        />
        <div className="relative mt-16 h-12" aria-label="Save, compare or share this property">
          <PropertyCardActions property={property} />
        </div>
        <BookVisitForm
          propertySlug={property.slug}
          propertyName={property.name}
          reservationAmountBDT={property.reservationAmountBDT}
        />
        <RecentlyViewedRail excludeSlug={property.slug} />

        {related.length > 0 ? (
          <section aria-labelledby="related-heading" className="mt-20">
            <h2
              id="related-heading"
              className="font-display text-2xl tracking-[0.06em] uppercase md:text-3xl"
            >
              More {property.categoryLabel}
            </h2>
            <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}

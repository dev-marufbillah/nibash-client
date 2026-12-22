import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories } from "@/config/brand";
import { PropertyCard } from "@/components/properties/property-card";
import { getProperties } from "@/lib/properties";

type Params = Promise<{ category: string }>;

// Real-time DB data: render this dynamic route on demand (Cache Components).
export const instant = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category } = await params;
  const found = categories.find((item) => item.slug === category);
  if (!found) notFound();
  return {
    title: found ? `${found.label} Properties` : "Properties",
    description: found
      ? `Browse Nibash Estates ${found.label.toLowerCase()} projects across Bangladesh.`
      : undefined,
  };
}

export default async function CategoryPage({ params }: { params: Params }) {
  const { category } = await params;
  const found = categories.find((item) => item.slug === category);
  if (!found) notFound();

  const result = await getProperties({ category: found.slug, limit: 60 });
  const properties = result.properties;

  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto max-w-[1680px] px-5 pt-32 pb-24 sm:px-8 lg:px-12 lg:pt-40 lg:pb-32">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Nibash Estates
        </p>
        <h1 className="mt-3 font-display text-4xl font-light tracking-[0.06em] uppercase md:text-6xl">
          {found.label} Properties
        </h1>
        <p className="mt-4 text-sm text-ink/60" role="status">
          {result.total} {result.total === 1 ? "project" : "projects"} published
        </p>

        <nav className="mt-8 flex flex-wrap gap-2" aria-label="Property categories">
          <Link
            href="/properties"
            className="border border-ink/25 px-4 py-2 text-[11px] font-semibold tracking-[0.24em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            All
          </Link>
          {categories.map((item) => (
            <Link
              key={item.slug}
              href={`/properties/${item.slug}`}
              aria-current={item.slug === found.slug ? "page" : undefined}
              className={
                item.slug === found.slug
                  ? "bg-ink px-4 py-2 text-[11px] font-semibold tracking-[0.24em] text-paper uppercase"
                  : "border border-ink/25 px-4 py-2 text-[11px] font-semibold tracking-[0.24em] uppercase transition-colors hover:border-bronze hover:text-bronze"
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {properties.length > 0 ? (
          <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="mt-16 border border-ink/10 px-6 py-16 text-center">
            <h2 className="font-display text-2xl uppercase">Nothing here yet</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/60">
              No {found.label.toLowerCase()} projects are published right now. Browse all
              properties to explore current launches.
            </p>
            <Link
              href="/properties"
              className="mt-8 inline-block border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              View all properties
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

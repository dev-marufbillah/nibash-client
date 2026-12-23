import Link from "next/link";
import { PropertyCard } from "@/components/properties/property-card";
import { RecentlyViewedRail } from "@/components/properties/recently-viewed-rail";
import { getProperties } from "@/lib/properties";

export default async function CustomerPropertiesPage() {
  const result = await getProperties({ limit: 12 });

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Customer dashboard
      </p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">Explore Properties</h1>
        <Link
          href="/properties"
          className="text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase underline-offset-4 hover:underline"
        >
          Open full catalogue
        </Link>
      </div>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Latest published projects. Open any property to see its full feature list and book a
        site visit.
      </p>

      {result.properties.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-ink/20 px-6 py-14 text-center">
          <p className="font-display text-2xl text-ink">No published properties yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink/60">
            New projects are being prepared by our property managers. Check back soon, or browse
            again after the catalogue is seeded.
          </p>
          <Link
            href="/properties"
            className="mt-6 inline-flex rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
          >
            Browse properties
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {result.properties.map((property) => (
            <PropertyCard key={property.slug} property={property} />
          ))}
        </div>
      )}

      <RecentlyViewedRail />
    </div>
  );
}

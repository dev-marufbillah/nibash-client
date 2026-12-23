import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { categories } from "@/config/brand";
import { PropertyCard } from "@/components/properties/property-card";
import { ListingsViewToggle } from "@/components/properties/listings-view-toggle";
import { RecentlyViewedRail } from "@/components/properties/recently-viewed-rail";
import type { ListingMapPoint } from "@/components/properties/listings-map";
import { getProperties } from "@/lib/properties";

export const metadata: Metadata = {
  title: "Properties",
  description:
    "Browse Nibash Estates residential, commercial, condominium and land projects in Dhaka, Chattogram and Sylhet.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(params: Record<string, string | string[] | undefined>, key: string) {
  const value = params[key];
  const text = Array.isArray(value) ? value[0] : value;
  return text?.trim() ? text.trim() : undefined;
}

const CITIES = ["Dhaka", "Chattogram", "Sylhet"];
const STATUSES = ["Handover-ready", "Ongoing", "Upcoming", "Completed"];

const selectClass =
  "w-full border border-ink/20 bg-transparent px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-bronze";
const labelClass = "mb-1.5 block text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase";

async function PropertiesContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = firstParam(params, "search");
  const category = firstParam(params, "category");
  const city = firstParam(params, "city");
  const status = firstParam(params, "status");
  const sort = firstParam(params, "sort") ?? "";
  const minAmount = firstParam(params, "minAmount") ?? "";
  const maxAmount = firstParam(params, "maxAmount") ?? "";
  const page = Math.max(1, Number.parseInt(firstParam(params, "page") ?? "1", 10) || 1);

  const result = await getProperties({
    search,
    category,
    city,
    status,
    page,
    limit: 12,
    sort: sort || undefined,
    minAmount: minAmount || undefined,
    maxAmount: maxAmount || undefined,
  });
  const { properties, total, pages } = result;
  const mapPoints: ListingMapPoint[] = properties
    .filter((property) => property.lat !== null && property.lng !== null)
    .map((property) => ({
      name: property.name,
      area: property.area,
      city: property.city,
      categorySlug: property.categorySlug,
      slug: property.slug,
      lat: property.lat as number,
      lng: property.lng as number,
    }));

  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (category) query.set("category", category);
    if (city) query.set("city", city);
    if (status) query.set("status", status);
    if (sort) query.set("sort", sort);
    if (minAmount) query.set("minAmount", minAmount);
    if (maxAmount) query.set("maxAmount", maxAmount);
    if (target > 1) query.set("page", String(target));
    const suffix = query.toString();
    return suffix ? `/properties?${suffix}` : "/properties";
  };

  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto max-w-[1680px] px-5 pt-32 pb-24 sm:px-8 lg:px-12 lg:pt-40 lg:pb-32">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Nibash Estates
        </p>
        <h1 className="mt-3 font-display text-4xl font-light tracking-[0.06em] uppercase md:text-6xl">
          Properties
        </h1>
        <p className="mt-4 text-sm text-ink/60" role="status">
          {total} {total === 1 ? "project" : "projects"} found
        </p>

        <form
          method="get"
          action="/properties"
          className="mt-10 grid gap-4 border-y border-ink/10 py-6 sm:grid-cols-2 lg:grid-cols-5"
          aria-label="Search and filter properties"
        >
          <div>
            <label htmlFor="filter-search" className={labelClass}>
              Search
            </label>
            <input
              id="filter-search"
              name="search"
              type="search"
              defaultValue={search ?? ""}
              placeholder="Name, area or city"
              className={selectClass}
            />
          </div>
          <div>
            <label htmlFor="filter-category" className={labelClass}>
              Category
            </label>
            <select id="filter-category" name="category" defaultValue={category ?? ""} className={selectClass}>
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-city" className={labelClass}>
              City
            </label>
            <select id="filter-city" name="city" defaultValue={city ?? ""} className={selectClass}>
              <option value="">All cities</option>
              {CITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
              {city && !CITIES.includes(city) ? <option value={city}>{city}</option> : null}
            </select>
          </div>
          <div>
            <label htmlFor="filter-status" className={labelClass}>
              Status
            </label>
            <select id="filter-status" name="status" defaultValue={status ?? ""} className={selectClass}>
              <option value="">All statuses</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
              {status && !STATUSES.includes(status) ? <option value={status}>{status}</option> : null}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="w-full bg-ink px-4 py-2.5 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine"
            >
              Search
            </button>
            <Link
              href="/properties"
              className="inline-flex items-center justify-center border border-ink/25 px-4 py-2.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              Reset
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:col-span-5">
            <div>
              <label htmlFor="filter-sort" className={labelClass}>
                Sort by
              </label>
              <select id="filter-sort" name="sort" defaultValue={sort} className={selectClass}>
                <option value="">Featured</option>
                <option value="price-asc">Reservation amount: low to high</option>
                <option value="price-desc">Reservation amount: high to low</option>
                <option value="newest">Newest first</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
            <div>
              <label htmlFor="filter-min" className={labelClass}>
                Min reservation (BDT)
              </label>
              <input
                id="filter-min"
                name="minAmount"
                type="number"
                min={0}
                inputMode="numeric"
                defaultValue={minAmount}
                placeholder="e.g. 50000"
                className={selectClass}
              />
            </div>
            <div>
              <label htmlFor="filter-max" className={labelClass}>
                Max reservation (BDT)
              </label>
              <input
                id="filter-max"
                name="maxAmount"
                type="number"
                min={0}
                inputMode="numeric"
                defaultValue={maxAmount}
                placeholder="e.g. 200000"
                className={selectClass}
              />
            </div>
          </div>
        </form>

        {properties.length > 0 ? (
          <>
            <ListingsViewToggle points={mapPoints} totalCount={total}>
            <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
            {pages > 1 ? (
              <nav className="mt-16 flex items-center justify-between" aria-label="Property pages">
                {page > 1 ? (
                  <Link
                    href={pageHref(page - 1)}
                    className="text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:text-bronze"
                  >
                    ← Previous
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-sm text-ink/55">
                  Page {page} of {pages}
                </span>
                {page < pages ? (
                  <Link
                    href={pageHref(page + 1)}
                    className="text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:text-bronze"
                  >
                    Next →
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            ) : null}
            </ListingsViewToggle>
            <RecentlyViewedRail />
          </>
        ) : (
          <div className="mt-16 border border-ink/10 px-6 py-16 text-center">
            <h2 className="font-display text-2xl uppercase">No properties match</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/60">
              Try a different search term, or clear the filters to see every published project.
            </p>
            <Link
              href="/properties"
              className="mt-8 inline-block border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              Clear filters
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <div className="bg-paper text-ink">
          <div className="mx-auto max-w-[1680px] px-5 pt-32 pb-24 sm:px-8 lg:px-12 lg:pt-40 lg:pb-32">
            <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
              Nibash Estates
            </p>
            <h1 className="mt-3 font-display text-4xl font-light tracking-[0.06em] uppercase md:text-6xl">
              Properties
            </h1>
            <p className="mt-10 text-sm text-ink/60" role="status">
              Loading properties…
            </p>
            <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {[0, 1, 2].map((index) => (
                <div key={index}>
                  <div className="aspect-[4/3] animate-pulse bg-secondary" />
                  <div className="mt-5 h-6 w-2/3 animate-pulse bg-secondary" />
                  <div className="mt-3 h-4 w-1/2 animate-pulse bg-secondary" />
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <PropertiesContent searchParams={searchParams} />
    </Suspense>
  );
}

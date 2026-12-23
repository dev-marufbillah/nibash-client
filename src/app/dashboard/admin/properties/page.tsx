"use client";

import { useConfirm } from "@/components/dashboard/confirm-dialog";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/dashboard/booking-ui";
import {
  adminDeleteProperty,
  adminUpdateProperty,
  adminListProperties,
  formatBDT,
} from "@/lib/bookings-api";
import type { Property } from "@/lib/properties";

export default function AdminPropertiesPage() {
  const confirmDialog = useConfirm();
  const [properties, setProperties] = useState<Property[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [publishedFilter, setPublishedFilter] = useState("");
  const [busySlug, setBusySlug] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await adminListProperties({
        search: appliedSearch || undefined,
        published: publishedFilter || undefined,
        limit: 100,
      });
      if (cancelled) return;
      if (result) {
        setProperties(result.properties);
        setError(false);
      } else {
        setProperties([]);
        setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [appliedSearch, publishedFilter]);

  async function handleTogglePublished(property: Property) {
    setBusySlug(property.slug);
    const ok = await adminUpdateProperty(property.slug, { published: !property.published });
    setBusySlug(null);
    if (ok) {
      toast.success(property.published ? "Property unpublished" : "Property published");
      setProperties((prev) =>
        (prev ?? []).map((p) => (p.slug === property.slug ? { ...p, published: !p.published } : p)),
      );
    } else {
      toast.error("Could not update visibility.");
    }
  }

  async function handleDelete(property: Property) {
    if (!(await confirmDialog(`Delete "${property.name}"? Properties with bookings will be archived instead of deleted, so booking history stays intact.`, { confirmLabel: "Delete / archive", danger: true }))) return;
    setBusySlug(property.slug);
    const ok = await adminDeleteProperty(property.slug);
    setBusySlug(null);
    if (ok) {
      toast.success("Property deleted");
      setProperties((prev) => (prev ?? []).filter((p) => p.slug !== property.slug));
    } else {
      toast.error("Could not delete this property.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">Admin</p>
          <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">All Properties</h1>
          <p className="mt-2 max-w-xl text-sm text-ink/60">
            Every listing on the platform, including drafts. Editing opens the full property
            editor.
          </p>
        </div>
        <Link
          href="/admin/properties/new"
          className="rounded-full bg-ink px-7 py-3.5 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
        >
          + Add property
        </Link>
      </div>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedSearch(search.trim());
        }}
      >
        <label className="flex min-w-52 flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">Search</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, area or city…"
            className="rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-bronze"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">Visibility</span>
          <select
            value={publishedFilter}
            onChange={(e) => setPublishedFilter(e.target.value)}
            className="rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm"
          >
            <option value="">All</option>
            <option value="true">Published only</option>
            <option value="false">Drafts only</option>
          </select>
        </label>
        <button
          type="submit"
          className="rounded-full bg-ink px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine"
        >
          Search
        </button>
      </form>

      <div className="mt-8">
        {error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="font-semibold text-red-800">Could not load properties.</p>
            <p className="mt-1 text-sm text-red-700/80">Please refresh and try again.</p>
          </div>
        ) : properties === null ? (
          <div className="space-y-4" aria-label="Loading properties">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-3xl bg-ink/10" />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <EmptyState
            title="No properties found"
            message={appliedSearch ? "Try a different search term." : "Create the first listing to get started."}
            actionLabel={appliedSearch ? undefined : "Add a property"}
            actionHref="/admin/properties/new"
          />
        ) : (
          <ul className="space-y-4">
            {properties.map((property) => (
              <li key={property.slug} className="rounded-3xl border border-ink/10 bg-white/70 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl text-ink">{property.name}</h2>
                    <p className="mt-1 text-sm text-ink/60">
                      {property.categoryLabel} · {property.area}, {property.city} · {property.status} ·
                      Reservation {formatBDT(property.reservationAmountBDT)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase ${
                        property.published ? "bg-emerald-100 text-emerald-800" : "bg-ink/10 text-ink/60"
                      }`}
                    >
                      {property.published ? "Published" : "Draft"}
                    </span>
                    {property.featured ? (
                      <span className="inline-flex rounded-full bg-bronze/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-bronze uppercase">
                        Featured
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    href={`/admin/properties/${property.slug}`}
                    className="rounded-full bg-ink px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-paper uppercase transition-colors hover:bg-pine"
                  >
                    Edit
                  </Link>
                  {property.published ? (
                    <Link
                      href={`/properties/${property.categorySlug}/${property.slug}`}
                      className="rounded-full border border-ink/25 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze"
                    >
                      View public page
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    disabled={busySlug === property.slug}
                    onClick={() => void handleTogglePublished(property)}
                    className="rounded-full border border-ink/25 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze disabled:opacity-60"
                  >
                    {property.published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    disabled={busySlug === property.slug}
                    onClick={() => void handleDelete(property)}
                    className="rounded-full border border-red-300 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-red-700 uppercase transition-colors hover:bg-red-50 disabled:opacity-60"
                  >
                    {busySlug === property.slug ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

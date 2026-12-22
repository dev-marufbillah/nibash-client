"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminGuard } from "@/components/admin/admin-guard";
import { adminFetch } from "@/lib/admin-api";

interface AdminProperty {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryLabel: string;
  area: string;
  city: string;
  status: string;
  published: boolean;
  featured: boolean;
}

function PropertiesContent() {
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const result = await adminFetch<{ properties: AdminProperty[] }>("/admin/properties?limit=100");
      if (cancelled) return;
      if (!result.ok || !result.data) {
        setError("Could not load properties. Please try again.");
      } else {
        setProperties(result.data.properties ?? []);
      }
      setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return properties;
    return properties.filter((property) =>
      [property.name, property.slug, property.area, property.city, property.categoryLabel]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [properties, search]);

  async function handleDelete(property: AdminProperty) {
    if (!window.confirm(`Delete "${property.name}"? This cannot be undone.`)) return;
    setDeletingId(property.id);
    setError("");
    const result = await adminFetch(`/admin/properties/${encodeURIComponent(property.id)}`, {
      method: "DELETE",
    });
    setDeletingId(null);
    if (!result.ok) {
      setError("Could not delete this property. Please try again.");
      return;
    }
    setProperties((current) => current.filter((item) => item.id !== property.id));
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl tracking-[0.06em] uppercase">Properties</h2>
          <p className="mt-2 text-sm text-ink/60" role="status">
            {loading ? "Loading…" : `${properties.length} total (including drafts)`}
          </p>
        </div>
        <Link
          href="/admin/properties/new"
          className="bg-ink px-5 py-2.5 text-[11px] font-semibold tracking-[0.24em] text-paper uppercase transition-colors hover:bg-pine"
        >
          New property
        </Link>
      </div>

      <div className="mt-6 max-w-md">
        <label htmlFor="admin-property-search" className="sr-only">
          Search properties
        </label>
        <input
          id="admin-property-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, area or city"
          className="w-full border border-ink/20 bg-transparent px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-bronze"
        />
      </div>

      {error ? (
        <p role="alert" className="mt-6 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="mt-10 text-sm text-ink/60" role="status">
          Loading properties…
        </p>
      ) : visible.length === 0 ? (
        <p className="mt-10 border border-ink/10 px-6 py-10 text-center text-sm text-ink/60">
          No properties match. Create the first one with “New property”.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
          {visible.map((property) => (
            <li key={property.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="truncate font-display text-lg tracking-wide uppercase">{property.name}</p>
                <p className="mt-1 text-sm text-ink/60">
                  {property.categoryLabel} · {property.area}, {property.city} ·{" "}
                  {property.published ? property.status : "Draft"}
                  {property.featured ? " · Featured" : ""}
                </p>
                <p className="text-xs text-ink/45">/{property.slug}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {property.published ? (
                  <Link
                    href={`/properties/${property.categorySlug}/${property.id}`}
                    className="border border-ink/25 px-3 py-2 text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze"
                  >
                    View
                  </Link>
                ) : null}
                <Link
                  href={`/admin/properties/${encodeURIComponent(property.id)}/edit`}
                  className="border border-ink/25 px-3 py-2 text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => void handleDelete(property)}
                  disabled={deletingId === property.id}
                  className="border border-red-300 px-3 py-2 text-[10px] font-semibold tracking-[0.2em] text-red-700 uppercase transition-colors hover:bg-red-50 disabled:opacity-60"
                >
                  {deletingId === property.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminPropertiesPage() {
  return (
    <AdminGuard>
      <PropertiesContent />
    </AdminGuard>
  );
}

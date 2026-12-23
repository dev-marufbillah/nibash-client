"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/booking-ui";
import {
  compareChangedEvent,
  loadCompare,
  removeFromCompare,
  type CompareItem,
} from "@/lib/compare";
import { formatBDT } from "@/lib/bookings-api";

export default function ComparePage() {
  const [items, setItems] = useState<CompareItem[] | null>(null);

  useEffect(() => {
    const refresh = () => setItems(loadCompare());
    refresh();
    window.addEventListener(compareChangedEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(compareChangedEvent, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  if (items === null) {
    return <div className="h-40 animate-pulse rounded-3xl bg-ink/10" aria-label="Loading comparison" />;
  }

  if (items.length === 0) {
    return (
      <div>
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Customer Dashboard
        </p>
        <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Compare Properties</h1>
        <div className="mt-8">
          <EmptyState
            title="Nothing to compare yet"
            message="Use the Compare button on property cards to add up to three properties here."
            actionLabel="Explore properties"
            actionHref="/properties"
          />
        </div>
      </div>
    );
  }

  const rows: Array<{ label: string; get: (item: CompareItem) => string }> = [
    { label: "Location", get: (i) => `${i.area}, ${i.city}` },
    { label: "Category", get: (i) => i.categoryLabel },
    { label: "Status", get: (i) => i.status },
    { label: "Beds", get: (i) => (i.beds === null ? "—" : String(i.beds)) },
    { label: "Baths", get: (i) => (i.baths === null ? "—" : String(i.baths)) },
    { label: "Size", get: (i) => (i.sizeSqft === null ? "—" : `${i.sizeSqft.toLocaleString()} sqft`) },
    { label: "Price", get: (i) => i.priceText || "On request" },
    {
      label: "Reservation amount",
      get: (i) => (i.reservationAmountBDT > 0 ? formatBDT(i.reservationAmountBDT) : "—"),
    },
  ];

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Customer Dashboard
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Compare Properties</h1>

      <div className="mt-8 overflow-x-auto rounded-3xl border border-ink/10 bg-white/70">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-ink/10">
              <th className="px-5 py-4 text-[11px] font-semibold tracking-[0.18em] text-ink/50 uppercase">
                Feature
              </th>
              {items.map((item) => (
                <th key={item.slug} className="px-5 py-4 align-top">
                  <Link
                    href={`/properties/${item.categorySlug}/${item.slug}`}
                    className="font-display text-lg text-ink underline-offset-4 hover:underline"
                  >
                    {item.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromCompare(item.slug)}
                    className="mt-2 block text-[11px] font-semibold tracking-[0.18em] text-red-600 uppercase underline-offset-2 hover:underline"
                  >
                    Remove
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-ink/5 last:border-0">
                <th className="px-5 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-ink/50 uppercase">
                  {row.label}
                </th>
                {items.map((item) => (
                  <td key={item.slug} className="px-5 py-3.5 text-ink/80">
                    {row.get(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

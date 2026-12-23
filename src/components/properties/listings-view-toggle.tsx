"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import type { ListingMapPoint } from "@/components/properties/listings-map";

const ListingsMap = dynamic(() => import("@/components/properties/listings-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center bg-secondary text-sm text-ink/60">
      Loading map…
    </div>
  ),
});

/**
 * Grid/Map view toggle for the listings page. The server-rendered card
 * grid is passed as children; the map view lazily loads Leaflet and
 * shows only properties that have coordinates.
 */
export function ListingsViewToggle({
  points,
  totalCount,
  children,
}: {
  points: ListingMapPoint[];
  totalCount: number;
  children: ReactNode;
}) {
  const [view, setView] = useState<"grid" | "map">("grid");
  const buttonClass = (active: boolean) =>
    `rounded-full px-5 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors ${
      active
        ? "bg-ink text-paper"
        : "border border-ink/25 text-ink hover:border-bronze hover:text-bronze"
    }`;

  return (
    <div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/60" role="group" aria-label="Listing view">
          <button
            type="button"
            onClick={() => setView("grid")}
            aria-pressed={view === "grid"}
            className={buttonClass(view === "grid")}
          >
            Grid view
          </button>{" "}
          <button
            type="button"
            onClick={() => setView("map")}
            aria-pressed={view === "map"}
            className={buttonClass(view === "map")}
          >
            Map view
          </button>
        </p>
        {view === "map" ? (
          <p className="text-sm text-ink/55">
            Showing {points.length} of {totalCount} properties with map locations.
          </p>
        ) : null}
      </div>

      {view === "grid" ? (
        children
      ) : points.length > 0 ? (
        <div className="mt-8 border border-ink/10">
          <ListingsMap points={points} />
        </div>
      ) : (
        <p className="mt-8 border border-dashed border-ink/20 px-6 py-12 text-center text-sm text-ink/60">
          None of the current results have map locations yet. Switch back to Grid view to browse
          them as cards.
        </p>
      )}
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";

export interface ListingMapPoint {
  name: string;
  area: string;
  city: string;
  categorySlug: string;
  slug: string;
  lat: number;
  lng: number;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export default function ListingsMap({ points }: { points: ListingMapPoint[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const containerNode = containerRef.current;
    let cancelled = false;
    let map: LeafletMap | undefined;
    const observers: Array<{ disconnect: () => void }> = [];

    async function init() {
      const container = containerRef.current;
      if (!container || container.dataset.initialised === "1") return;
      container.dataset.initialised = "1";
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;
      map = L.map(containerRef.current, { scrollWheelZoom: true, attributionControl: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);
      const bounds: [number, number][] = [];
      for (const point of points) {
        const icon = L.divIcon({
          className: "nibash-pin",
          html: `<span><b>${escapeHtml(point.name.charAt(0))}</b></span>`,
          iconSize: [34, 34],
          iconAnchor: [17, 32],
        });
        L.marker([point.lat, point.lng], { icon })
          .addTo(map)
          .bindPopup(
            `<strong>${escapeHtml(point.name)}</strong><br>${escapeHtml(point.area)}, ${escapeHtml(point.city)}<br><a href="/properties/${escapeHtml(point.categorySlug)}/${escapeHtml(point.slug)}">View property</a>`,
          );
        bounds.push([point.lat, point.lng]);
      }
      const applyView = () => {
        if (!map) return;
        map.invalidateSize();
        if (bounds.length > 1) map.fitBounds(bounds, { padding: [44, 44] });
        else if (bounds.length === 1) map.setView(bounds[0], 13);
        else map.setView([23.81, 90.41], 11);
      };
      applyView();
      window.setTimeout(applyView, 600);
      const ro = new ResizeObserver(() => map?.invalidateSize({ pan: true }));
      ro.observe(containerRef.current);
      observers.push(ro);
    }

    void init();
    return () => {
      cancelled = true;
      observers.forEach((o) => o.disconnect());
      map?.remove();
      if (containerNode) delete containerNode.dataset.initialised;
    };
  }, [points]);

  return (
    <div
      ref={containerRef}
      className="h-[480px] w-full"
      role="application"
      aria-label="Map of listed property locations"
    />
  );
}

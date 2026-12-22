"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { mapPoints, type MapPoint } from "@/config/home-content";

export default function PresenceMap({ points = mapPoints }: { points?: MapPoint[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const containerNode = containerRef.current;
    let cancelled = false;
    let map: LeafletMap | undefined;
    const cleanupObservers: Array<() => void> = [];

    async function init() {
      const container = containerRef.current;
      if (!container || container.dataset.initialised === "1") return;
      container.dataset.initialised = "1";
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;
      map = L.map(containerRef.current, { scrollWheelZoom: false, attributionControl: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);
      const bounds: [number, number][] = [];
      for (const point of points) {
        const icon = L.divIcon({
          className: "nibash-pin",
          html: `<span><b>${point.name.charAt(0)}</b></span>`,
          iconSize: [34, 34],
          iconAnchor: [17, 32],
        });
        L.marker([point.lat, point.lng], { icon })
          .addTo(map)
          .bindPopup(`<strong>${point.name}</strong><br>${point.area}, ${point.city}`);
        bounds.push([point.lat, point.lng]);
      }
      const applyView = () => {
        if (!map) return;
        map.invalidateSize();
        const lats = bounds.map((b) => b[0]);
        const lngs = bounds.map((b) => b[1]);
        const span = Math.max(...lats) - Math.min(...lats) + (Math.max(...lngs) - Math.min(...lngs));
        if (bounds.length > 1 && span < 0.6) map.fitBounds(bounds, { padding: [44, 44] });
        else map.setView([23.81, 90.41], 11);
      };
      applyView();
      window.setTimeout(applyView, 600);
      const ro = new ResizeObserver(() => map?.invalidateSize({ pan: true }));
      ro.observe(containerRef.current);
      cleanupObservers.push(() => ro.disconnect());
    }

    void init();
    return () => {
      cancelled = true;
      cleanupObservers.forEach((fn) => fn());
      map?.remove();
      if (containerNode) delete containerNode.dataset.initialised;
    };
  }, [points]);

  return <div ref={containerRef} className="h-full w-full" role="application" aria-label="Map of Nibash Estates project locations" />;
}

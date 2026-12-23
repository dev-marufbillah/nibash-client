"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadRecentlyViewed, type RecentItem } from "@/lib/recently-viewed";

/** "Recently viewed" rail on the listings page (this device only). */
export function RecentlyViewedRail({ excludeSlug }: { excludeSlug?: string }) {
  const [items, setItems] = useState<RecentItem[]>([]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setItems(loadRecentlyViewed().filter((item) => item.slug !== excludeSlug));
    });
    return () => cancelAnimationFrame(raf);
  }, [excludeSlug]);

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="recently-viewed-heading" className="mt-16">
      <h2
        id="recently-viewed-heading"
        className="font-display text-xl tracking-[0.06em] text-ink uppercase"
      >
        Recently viewed
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2.5">
        {items.slice(0, 8).map((item) => (
          <li key={item.slug}>
            <Link
              href={`/properties/${item.categorySlug}/${item.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-sm text-ink transition-colors hover:border-bronze hover:text-bronze"
            >
              <span className="font-medium">{item.name}</span>
              <span className="text-ink/50">
                {item.area}, {item.city}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

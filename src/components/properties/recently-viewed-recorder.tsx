"use client";

import { useEffect } from "react";
import { recordRecentlyViewed } from "@/lib/recently-viewed";

/** Records the current property into "Recently viewed" (renders nothing). */
export function RecentlyViewedRecorder({
  slug,
  name,
  categorySlug,
  area,
  city,
}: {
  slug: string;
  name: string;
  categorySlug: string;
  area: string;
  city: string;
}) {
  useEffect(() => {
    recordRecentlyViewed({ slug, name, categorySlug, area, city });
  }, [slug, name, categorySlug, area, city]);
  return null;
}

/** Recently viewed properties (localStorage, most recent first, max 12). */

export interface RecentItem {
  slug: string;
  name: string;
  categorySlug: string;
  area: string;
  city: string;
  viewedAt: string;
}

const STORAGE_KEY = "nibash-recently-viewed-v1";
const LIMIT = 12;

export function loadRecentlyViewed(): RecentItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as RecentItem).slug === "string",
    );
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(item: Omit<RecentItem, "viewedAt">): void {
  if (typeof window === "undefined") return;
  const current = loadRecentlyViewed().filter((entry) => entry.slug !== item.slug);
  const next = [{ ...item, viewedAt: new Date().toISOString() }, ...current].slice(0, LIMIT);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures.
  }
}

/**
 * Compare store (localStorage, max 3 properties). Property cards and the
 * compare page subscribe to change events to stay in sync.
 */

export interface CompareItem {
  slug: string;
  name: string;
  categorySlug: string;
  categoryLabel: string;
  area: string;
  city: string;
  status: string;
  beds: number | null;
  baths: number | null;
  sizeSqft: number | null;
  priceText: string;
  reservationAmountBDT: number;
}

const STORAGE_KEY = "nibash-compare-v1";
export const compareChangedEvent = "nibash-compare-changed";
export const COMPARE_LIMIT = 3;

export function loadCompare(): CompareItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CompareItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CompareItem).slug === "string",
    );
  } catch {
    return [];
  }
}

function save(items: CompareItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage failures.
  }
  window.dispatchEvent(new Event(compareChangedEvent));
}

export function isInCompare(slug: string): boolean {
  return loadCompare().some((item) => item.slug === slug);
}

export function toggleCompare(item: CompareItem): { added: boolean; full: boolean } {
  const current = loadCompare();
  if (current.some((entry) => entry.slug === item.slug)) {
    save(current.filter((entry) => entry.slug !== item.slug));
    return { added: false, full: false };
  }
  if (current.length >= COMPARE_LIMIT) {
    return { added: false, full: true };
  }
  save([...current, item]);
  return { added: true, full: false };
}

export function removeFromCompare(slug: string): void {
  save(loadCompare().filter((entry) => entry.slug !== slug));
}

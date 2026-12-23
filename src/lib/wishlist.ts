/**
 * Wishlist store (localStorage). Saved on this device; the wishlist page
 * and property cards subscribe to change events to stay in sync.
 */

export interface WishlistItem {
  slug: string;
  name: string;
  categorySlug: string;
  area: string;
  city: string;
  reservationAmountBDT: number;
  savedAt: string;
}

const STORAGE_KEY = "nibash-wishlist-v1";
export const wishlistChangedEvent = "nibash-wishlist-changed";

export function loadWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is WishlistItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as WishlistItem).slug === "string",
    );
  } catch {
    return [];
  }
}

function save(items: WishlistItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full/blocked — wishlist silently stays in-memory for the page.
  }
  window.dispatchEvent(new Event(wishlistChangedEvent));
}

export function isWishlisted(slug: string): boolean {
  return loadWishlist().some((item) => item.slug === slug);
}

export function toggleWishlist(item: Omit<WishlistItem, "savedAt">): boolean {
  const current = loadWishlist();
  const exists = current.some((entry) => entry.slug === item.slug);
  if (exists) {
    save(current.filter((entry) => entry.slug !== item.slug));
    return false;
  }
  save([{ ...item, savedAt: new Date().toISOString() }, ...current]);
  return true;
}

export function removeFromWishlist(slug: string): void {
  save(loadWishlist().filter((entry) => entry.slug !== slug));
}

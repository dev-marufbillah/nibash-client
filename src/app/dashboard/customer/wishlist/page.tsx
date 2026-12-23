"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/booking-ui";
import {
  loadWishlist,
  removeFromWishlist,
  wishlistChangedEvent,
  type WishlistItem,
} from "@/lib/wishlist";
import { formatBDT } from "@/lib/bookings-api";

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[] | null>(null);

  useEffect(() => {
    const refresh = () => setItems(loadWishlist());
    refresh();
    window.addEventListener(wishlistChangedEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(wishlistChangedEvent, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Customer Dashboard
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Wishlist</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Properties you saved with the heart button. They stay on this device.
      </p>

      <div className="mt-8">
        {items === null ? (
          <div className="h-40 animate-pulse rounded-3xl bg-ink/10" aria-label="Loading wishlist" />
        ) : items.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            message="Tap the heart on any property card to save it here for later."
            actionLabel="Explore properties"
            actionHref="/properties"
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {items.map((item) => (
              <li key={item.slug} className="rounded-3xl border border-ink/10 bg-white/70 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/properties/${item.categorySlug}/${item.slug}`}
                      className="font-display text-xl text-ink underline-offset-4 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm text-ink/60">
                      {item.area}, {item.city}
                    </p>
                    {item.reservationAmountBDT > 0 ? (
                      <p className="mt-1 text-sm text-ink/60">
                        Reservation {formatBDT(item.reservationAmountBDT)}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.slug)}
                    className="rounded-full border border-ink/20 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors hover:border-red-400 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

"use client";

import { GitCompareArrows, Heart, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { isInCompare, toggleCompare } from "@/lib/compare";
import { isWishlisted, toggleWishlist, wishlistChangedEvent } from "@/lib/wishlist";
import type { Property } from "@/lib/properties";

function stop(event: React.MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/**
 * Wishlist / compare / share actions for a property. Rendered over the
 * card image; clicks never navigate (preventDefault + stopPropagation).
 */
export function PropertyCardActions({ property }: { property: Property }) {
  const [wishlisted, setWishlisted] = useState(false);
  const [compared, setCompared] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setWishlisted(isWishlisted(property.slug));
      setCompared(isInCompare(property.slug));
    };
    refresh();
    window.addEventListener(wishlistChangedEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(wishlistChangedEvent, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [property.slug]);

  function handleWishlist(event: React.MouseEvent) {
    stop(event);
    const added = toggleWishlist({
      slug: property.slug,
      name: property.name,
      categorySlug: property.categorySlug,
      area: property.area,
      city: property.city,
      reservationAmountBDT: property.reservationAmountBDT,
    });
    toast[added ? "success" : "info"](
      added ? "Saved to your wishlist" : "Removed from your wishlist",
    );
  }

  function handleCompare(event: React.MouseEvent) {
    stop(event);
    const result = toggleCompare({
      slug: property.slug,
      name: property.name,
      categorySlug: property.categorySlug,
      categoryLabel: property.categoryLabel,
      area: property.area,
      city: property.city,
      status: property.status,
      beds: property.beds,
      baths: property.baths,
      sizeSqft: property.sizeSqft,
      priceText: property.priceText,
      reservationAmountBDT: property.reservationAmountBDT,
    });
    if (result.full) {
      toast.error("Compare holds up to 3 properties. Remove one first.");
      return;
    }
    toast[result.added ? "success" : "info"](
      result.added ? "Added to compare (dashboard → Compare)" : "Removed from compare",
    );
  }

  async function handleShare(event: React.MouseEvent) {
    stop(event);
    const url = `${window.location.origin}/properties/${property.categorySlug}/${property.slug}`;
    const shareData = { title: `${property.name} — Nibash Estates`, text: `${property.name} in ${property.area}, ${property.city}`, url };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      throw new Error("no-web-share");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        toast.success("Property link copied to clipboard");
      } catch {
        toast.error("Could not copy the link automatically.");
      }
    }
  }

  const buttonClass =
    "flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition-colors hover:bg-white";

  return (
    <div className="absolute top-4 right-4 z-10 flex gap-2">
      <button
        type="button"
        onClick={handleWishlist}
        aria-pressed={wishlisted}
        aria-label={wishlisted ? `Remove ${property.name} from wishlist` : `Save ${property.name} to wishlist`}
        title={wishlisted ? "Saved in wishlist" : "Save to wishlist"}
        className={`${buttonClass} ${wishlisted ? "text-bronze" : ""}`}
      >
        <Heart className={`h-4.5 w-4.5 ${wishlisted ? "fill-bronze" : ""}`} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={handleCompare}
        aria-pressed={compared}
        aria-label={compared ? `Remove ${property.name} from compare` : `Compare ${property.name}`}
        title={compared ? "In compare list" : "Add to compare"}
        className={`${buttonClass} ${compared ? "bg-ink text-paper hover:bg-ink" : ""}`}
      >
        <GitCompareArrows className="h-4.5 w-4.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={handleShare}
        aria-label={`Share ${property.name}`}
        title="Share this property"
        className={buttonClass}
      >
        <Share2 className="h-4.5 w-4.5" aria-hidden="true" />
      </button>
    </div>
  );
}

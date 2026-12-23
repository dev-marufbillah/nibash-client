"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface LatestReview {
  _id: string;
  propertySlug: string;
  propertyName: string;
  categorySlug: string;
  customerName: string;
  rating: number;
  text: string;
  createdAt: string;
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

/** Real customer reviews from the database; renders nothing when there are none yet. */
export function Testimonials() {
  const [reviews, setReviews] = useState<LatestReview[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`${API_URL}/reviews`);
        if (!response.ok) return;
        const data = (await response.json()) as { reviews?: LatestReview[] };
        if (!cancelled && Array.isArray(data.reviews)) {
          setReviews(data.reviews.filter((r) => r.text.trim().length > 0));
        }
      } catch {
        // Testimonials are decorative — fail silently to an empty section.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section className="bg-paper text-ink" aria-labelledby="testimonials-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Customer stories
        </p>
        <h2
          id="testimonials-heading"
          className="mt-4 max-w-2xl font-display text-4xl leading-[1.12] font-light md:text-5xl"
        >
          Visits our customers loved
        </h2>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <figure
              key={review._id}
              className="flex h-full flex-col rounded-3xl border border-ink/10 bg-white/70 p-6"
            >
              <div className="flex gap-1" aria-label={`Rated ${review.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < review.rating ? "fill-bronze text-bronze" : "text-ink/25"}`}
                    aria-hidden
                  />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink/75">
                “{review.text}”
              </blockquote>
              <figcaption className="mt-5 border-t border-ink/10 pt-4">
                <span className="block text-sm font-semibold">{review.customerName}</span>
                {review.propertySlug && review.categorySlug ? (
                  <Link
                    href={`/properties/${review.categorySlug}/${review.propertySlug}`}
                    className="text-xs text-bronze underline-offset-4 hover:underline"
                  >
                    {review.propertyName}
                  </Link>
                ) : (
                  <span className="text-xs text-ink/55">{review.propertyName}</span>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

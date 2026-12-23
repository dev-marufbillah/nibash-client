"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookingSkeleton, BookingStatusChip, PaymentStatusChip, isAwaitingPayment } from "@/components/dashboard/booking-ui";
import { formatBDT, listBookings, type Booking } from "@/lib/bookings-api";
import { useSession } from "@/lib/auth-client";

export default function CustomerOverviewPage() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await listBookings({ limit: 100 });
      if (cancelled) return;
      if (result) {
        setBookings(result.bookings);
      } else {
        setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const list = bookings ?? [];
    return {
      total: list.length,
      upcoming: list.filter((b) =>
        ["confirmed", "preparation", "in_progress"].includes(b.status),
      ).length,
      pending: list.filter((b) => b.status === "pending").length,
      confirmed: list.filter((b) => b.status === "confirmed").length,
      completed: list.filter((b) => b.status === "completed").length,
      paidTotalBDT: list
        .filter((b) => b.paymentStatus === "paid")
        .reduce((sum, b) => sum + b.reservationAmountBDT, 0),
      awaiting: list.filter(isAwaitingPayment).length,
      paid: list.filter((b) => b.paymentStatus === "paid").length,
    };
  }, [bookings]);

  const firstName = (session?.user?.name ?? "there").split(" ")[0];

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Welcome back
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Hello, {firstName}</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Track your site visits from request to completion, pay your reservation amount once your
        visit is done, and download receipts anytime.
      </p>

      {bookings === null && !error ? (
        <div className="mt-10">
          <BookingSkeleton rows={2} />
        </div>
      ) : error ? (
        <div className="mt-10 rounded-3xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="font-semibold text-red-800">We could not load your bookings.</p>
          <p className="mt-1 text-sm text-red-700/80">Please check your connection and refresh the page.</p>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { label: "Total bookings", value: String(stats.total), hint: "All visits requested" },
              { label: "Pending requests", value: String(stats.pending), hint: "Waiting for the manager" },
              { label: "Confirmed bookings", value: String(stats.confirmed), hint: "Visits confirmed" },
              { label: "Completed visits", value: String(stats.completed), hint: "Finished visits" },
              { label: "Total amount paid", value: formatBDT(stats.paidTotalBDT), hint: "Reservation amounts paid" },
              { label: "Awaiting payment", value: String(stats.awaiting), hint: "Completed visits to pay for" },
            ].map((card) => (
              <div key={card.label} className="rounded-3xl border border-ink/10 bg-white/70 p-5">
                <p className="text-[11px] font-semibold tracking-[0.22em] text-ink/50 uppercase">
                  {card.label}
                </p>
                <p className="font-display mt-2 text-4xl text-ink">{card.value}</p>
                <p className="mt-1 text-xs text-ink/55">{card.hint}</p>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl text-ink">Recent bookings</h2>
              <Link
                href="/dashboard/customer/bookings"
                className="text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase underline-offset-4 hover:underline"
              >
                View all bookings
              </Link>
            </div>
            {bookings && bookings.length > 0 ? (
              <ul className="mt-5 space-y-4">
                {bookings.slice(0, 5).map((booking) => (
                  <li
                    key={booking.id}
                    className="rounded-3xl border border-ink/10 bg-white/70 p-5 transition-colors hover:border-bronze/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/dashboard/customer/bookings/${booking.id}`}
                          className="font-display text-xl text-ink underline-offset-4 hover:underline"
                        >
                          {booking.propertyName}
                        </Link>
                        <p className="mt-1 text-sm text-ink/60">
                          Visit on {booking.visitDate} at {booking.timeSlot} · {booking.visitors}{" "}
                          visitor{booking.visitors === 1 ? "" : "s"} ·{" "}
                          {formatBDT(booking.reservationAmountBDT)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <BookingStatusChip status={booking.status} />
                        <PaymentStatusChip status={booking.paymentStatus} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 rounded-3xl border border-dashed border-ink/20 bg-white/60 px-6 py-12 text-center">
                <p className="font-display text-xl text-ink">No bookings yet</p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-ink/60">
                  Explore our properties and book a site visit. Our manager will confirm your slot
                  shortly.
                </p>
                <Link
                  href="/properties"
                  className="mt-6 inline-block rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
                >
                  Explore properties
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

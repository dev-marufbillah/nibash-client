"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookingSkeleton, BookingStatusChip, PaymentStatusChip } from "@/components/dashboard/booking-ui";
import { formatBDT, listBookings, listManagerProperties, listPayments, type Booking } from "@/lib/bookings-api";

export default function ManagerOverviewPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [revenueBDT, setRevenueBDT] = useState<number | null>(null);
  const [paidCount, setPaidCount] = useState<number | null>(null);
  const [propertyTotal, setPropertyTotal] = useState<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [bookingResult, paymentResult, propertyResult] = await Promise.all([
        listBookings({ limit: 100 }),
        listPayments({ status: "paid", limit: 100 }),
        listManagerProperties({ limit: 1 }),
      ]);
      if (cancelled) return;
      if (bookingResult) {
        setBookings(bookingResult.bookings);
      } else {
        setError(true);
      }
      if (paymentResult) {
        setRevenueBDT(
          paymentResult.transactions.reduce((sum, tx) => sum + tx.amountBDT, 0),
        );
        setPaidCount(paymentResult.transactions.length);
      }
      if (propertyResult) {
        setPropertyTotal(propertyResult.total);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const list = bookings ?? [];
    const today = new Date().toISOString().slice(0, 10);
    return {
      totalRequests: list.length,
      confirmed: list.filter((b) => b.status === "confirmed").length,
      pending: list.filter((b) => b.status === "pending").length,
      today: list.filter((b) => b.visitDate === today && b.status !== "cancelled" && b.status !== "rejected").length,
      inProgress: list.filter((b) => b.status === "in_progress" || b.status === "preparation").length,
      completed: list.filter((b) => b.status === "completed").length,
      awaiting: list.filter(
        (b) => b.status === "completed" && (b.paymentStatus === "unpaid" || b.paymentStatus === "failed"),
      ).length,
    };
  }, [bookings]);

  const pendingList = (bookings ?? []).filter((b) => b.status === "pending").slice(0, 5);

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Property Manager
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Manager Overview</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Visit requests for your properties, what needs attention today, and revenue collected.
      </p>

      {bookings === null && !error ? (
        <div className="mt-10">
          <BookingSkeleton rows={2} />
        </div>
      ) : error ? (
        <div className="mt-10 rounded-3xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="font-semibold text-red-800">Could not load your visits.</p>
          <p className="mt-1 text-sm text-red-700/80">Please refresh the page and try again.</p>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { label: "Total properties", value: propertyTotal === null ? "—" : String(propertyTotal), hint: "Your listings (published + draft)" },
              { label: "Booking requests", value: String(stats.totalRequests), hint: "All visit requests received" },
              { label: "Pending requests", value: String(stats.pending), hint: "Waiting for your decision" },
              { label: "Confirmed bookings", value: String(stats.confirmed), hint: "Accepted, not yet started" },
              { label: "Completed visits", value: String(stats.completed), hint: "All finished visits" },
              { label: "Awaiting payment", value: String(stats.awaiting), hint: "Completed, not yet paid" },
              {
                label: "Total revenue received",
                value: revenueBDT === null ? "—" : formatBDT(revenueBDT),
                hint: "Paid reservation amounts",
              },
              {
                label: "Successful transactions",
                value: paidCount === null ? "—" : String(paidCount),
                hint: "Completed online payments",
              },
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
              <h2 className="font-display text-2xl text-ink">Needs your decision</h2>
              <Link
                href="/dashboard/manager/visits"
                className="text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase underline-offset-4 hover:underline"
              >
                All visit requests
              </Link>
            </div>
            {pendingList.length > 0 ? (
              <ul className="mt-5 space-y-4">
                {pendingList.map((booking) => (
                  <li key={booking.id} className="rounded-3xl border border-ink/10 bg-white/70 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/dashboard/manager/visits/${booking.id}`}
                          className="font-display text-xl text-ink underline-offset-4 hover:underline"
                        >
                          {booking.propertyName}
                        </Link>
                        <p className="mt-1 text-sm text-ink/60">
                          {booking.visitDate} at {booking.timeSlot} · {booking.visitors} visitor
                          {booking.visitors === 1 ? "" : "s"} · {booking.customerName}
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
              <p className="mt-5 rounded-3xl border border-dashed border-ink/20 bg-white/60 px-6 py-10 text-center text-sm text-ink/60">
                No pending requests right now. New visit requests will appear here.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

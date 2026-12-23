"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  formatBDT,
  getBooking,
  listPayments,
  type Booking,
  type Transaction,
} from "@/lib/bookings-api";

export default function BookingReceiptPage() {
  const params = useParams<{ id: string }>();
  const bookingId = params.id;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [bookingResult, paymentsResult] = await Promise.all([
        getBooking(bookingId),
        listPayments({ bookingId, limit: 20 }),
      ]);
      if (cancelled) return;
      setBooking(bookingResult);
      const txs = paymentsResult?.transactions ?? [];
      setTransaction(txs.find((t) => t.status === "paid") ?? txs[0] ?? null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  if (loading) {
    return <div className="h-72 animate-pulse rounded-3xl bg-ink/10" aria-label="Loading receipt" />;
  }

  if (!booking) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-12 text-center">
        <h1 className="font-display text-2xl text-red-900">Receipt not available</h1>
        <p className="mt-2 text-sm text-red-700/80">We could not find this booking.</p>
        <Link
          href="/dashboard/customer/bookings"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase"
        >
          Back to my bookings
        </Link>
      </div>
    );
  }

  const paid = transaction?.status === "paid" || booking.paymentStatus === "paid";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/dashboard/customer/bookings/${booking.id}`}
          className="text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase underline-offset-4 hover:underline"
        >
          ← Back to booking
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine"
        >
          Print / Save PDF
        </button>
      </div>

      <article className="mx-auto mt-8 max-w-2xl rounded-3xl border border-ink/15 bg-white p-8 shadow-sm sm:p-10">
        <header className="flex items-start justify-between gap-4 border-b border-ink/10 pb-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
              Nibash Estates
            </p>
            <h1 className="font-display mt-2 text-3xl text-ink">
              {paid ? "Payment Receipt" : "Booking Confirmation"}
            </h1>
          </div>
          <span
            className={`rounded-full px-4 py-1.5 text-[11px] font-bold tracking-[0.18em] uppercase ${
              paid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
            }`}
          >
            {paid ? "Paid" : "Awaiting Payment"}
          </span>
        </header>

        <dl className="mt-6 space-y-3 text-sm">
          {[
            ["Booking reference", booking.id],
            ["Property", booking.propertyName],
            ["Visit date", `${booking.visitDate} at ${booking.timeSlot}`],
            ["Visitors", String(booking.visitors)],
            ["Customer", `${booking.customerName} (${booking.customerEmail})`],
            ["Visit status", booking.status.replace("_", " ")],
          ].map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-6 border-b border-ink/8 py-2 last:border-0">
              <dt className="text-[11px] font-semibold tracking-[0.2em] text-ink/50 uppercase">{label}</dt>
              <dd className="text-right font-medium text-ink capitalize">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 rounded-2xl bg-ink/[0.04] p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">
              Reservation amount
            </p>
            <p className="font-display text-2xl text-ink">{formatBDT(booking.reservationAmountBDT)}</p>
          </div>
          {transaction ? (
            <>
              <div className="mt-3 flex items-baseline justify-between text-sm">
                <p className="text-ink/60">Charged via Stripe (USD)</p>
                <p className="font-medium text-ink">
                  ${(transaction.amountUSDCents / 100).toFixed(2)} {transaction.currency.toUpperCase()}
                </p>
              </div>
              <div className="mt-1 flex items-baseline justify-between text-sm">
                <p className="text-ink/60">Transaction reference</p>
                <p className="font-mono text-xs text-ink/80">{transaction.id}</p>
              </div>
              {transaction.paidAt ? (
                <div className="mt-1 flex items-baseline justify-between text-sm">
                  <p className="text-ink/60">Paid on</p>
                  <p className="font-medium text-ink">{new Date(transaction.paidAt).toLocaleString("en-GB")}</p>
                </div>
              ) : null}
            </>
          ) : (
            <p className="mt-3 text-sm text-ink/60">
              No payment recorded yet. Pay from your booking page once the visit is completed.
            </p>
          )}
        </div>

        <footer className="mt-8 border-t border-ink/10 pt-5 text-xs leading-relaxed text-ink/50">
          <p>
            This {paid ? "receipt" : "confirmation"} was issued by Nibash Estates. The reservation
            amount is a fixed, one-time payment made after the site visit is completed. Keep this
            reference for any support request.
          </p>
        </footer>
      </article>
    </div>
  );
}

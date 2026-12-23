"use client";

import {
  BOOKING_STATUS_LABELS,
  formatBDT,
  type Booking,
  type BookingStatus,
  type PaymentStatus,
} from "@/lib/bookings-api";

export function BookingStatusChip({ status }: { status: BookingStatus }) {
  const styles: Record<BookingStatus, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-emerald-100 text-emerald-800",
    preparation: "bg-sky-100 text-sky-800",
    in_progress: "bg-indigo-100 text-indigo-800",
    completed: "bg-pine/15 text-pine",
    rejected: "bg-red-100 text-red-700",
    cancelled: "bg-ink/10 text-ink/60",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase ${styles[status]}`}
    >
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}

export function PaymentStatusChip({ status }: { status: PaymentStatus }) {
  const styles: Record<PaymentStatus, string> = {
    unpaid: "bg-amber-100 text-amber-800",
    pending: "bg-sky-100 text-sky-800",
    paid: "bg-emerald-100 text-emerald-800",
    failed: "bg-red-100 text-red-700",
    refunded: "bg-ink/10 text-ink/60",
  };
  const labels: Record<PaymentStatus, string> = {
    unpaid: "Awaiting Payment",
    pending: "Payment Pending",
    paid: "Paid",
    failed: "Payment Failed",
    refunded: "Refunded",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export function isAwaitingPayment(booking: Booking): boolean {
  return (
    booking.status === "completed" &&
    (booking.paymentStatus === "unpaid" || booking.paymentStatus === "failed")
  );
}

export function BookingAmount({ booking }: { booking: Booking }) {
  return <span className="font-semibold text-ink">{formatBDT(booking.reservationAmountBDT)}</span>;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  actionHref,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-ink/20 bg-white/60 px-6 py-14 text-center">
      <h2 className="font-display text-2xl text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-ink/60">{message}</p>
      {actionLabel && actionHref ? (
        <a
          href={actionHref}
          className="mt-7 inline-block rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
        >
          {actionLabel}
        </a>
      ) : null}
    </div>
  );
}

export function BookingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-label="Loading bookings">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-3xl border border-ink/10 bg-white/70 p-6">
          <div className="h-5 w-48 rounded bg-ink/10" />
          <div className="mt-3 h-4 w-72 rounded bg-ink/10" />
          <div className="mt-5 flex gap-2">
            <div className="h-7 w-24 rounded-full bg-ink/10" />
            <div className="h-7 w-28 rounded-full bg-ink/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

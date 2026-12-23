"use client";

import { useConfirm } from "@/components/dashboard/confirm-dialog";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  BookingAmount,
  BookingSkeleton,
  BookingStatusChip,
  EmptyState,
  PaymentStatusChip,
  isAwaitingPayment,
} from "@/components/dashboard/booking-ui";
import {
  cancelBooking,
  formatBDT,
  listBookings,
  startCheckout,
  BOOKING_STATUS_LABELS,
  type Booking,
  type BookingStatus,
} from "@/lib/bookings-api";

function BookingsList() {
  const confirmDialog = useConfirm();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status") ?? "";
  const paymentFilter = searchParams.get("paymentStatus") ?? "";
  const search = searchParams.get("search") ?? "";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(false);
  const [searchInput, setSearchInput] = useState(search);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(false);
    const result = await listBookings({
      status: statusFilter || undefined,
      paymentStatus: paymentFilter || undefined,
      search: search || undefined,
      page,
      limit: 12,
    });
    if (result) {
      setBookings(result.bookings);
      setTotalPages(result.totalPages);
    } else {
      setBookings([]);
      setError(true);
    }
  }, [statusFilter, paymentFilter, search, page]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await listBookings({
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
        search: search || undefined,
        page,
        limit: 12,
      });
      if (cancelled) return;
      if (result) {
        setBookings(result.bookings);
        setTotalPages(result.totalPages);
        setError(false);
      } else {
        setBookings([]);
        setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, paymentFilter, search, page]);

  function updateParams(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    if (!("page" in next)) params.delete("page");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  async function handleCancel(booking: Booking) {
    if (!(await confirmDialog(`Cancel your visit to ${booking.propertyName} on ${booking.visitDate}?`, { confirmLabel: "Cancel visit", danger: true }))) {
      return;
    }
    setBusyId(booking.id);
    const ok = await cancelBooking(booking.id);
    setBusyId(null);
    if (ok) {
      toast.success("Booking cancelled");
      void load();
    } else {
      toast.error("Could not cancel this booking. It may no longer be pending.");
    }
  }

  async function handlePayNow(booking: Booking) {
    setBusyId(booking.id);
    const result = await startCheckout(booking.id);
    setBusyId(null);
    if (result.ok && result.url) {
      window.location.href = result.url;
      return;
    }
    toast.error(result.error ?? "Online payment is not available right now. Please try again later.");
  }

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Customer Dashboard
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">My Bookings</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Every site visit you requested, its live status, and its payment state. You pay the fixed
        reservation amount once, after your visit is completed.
      </p>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          updateParams({ search: searchInput.trim() });
        }}
      >
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">Visit status</span>
          <select
            value={statusFilter}
            onChange={(e) => updateParams({ status: e.target.value })}
            className="rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm"
          >
            <option value="">All statuses</option>
            {(Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]).map((s) => (
              <option key={s} value={s}>
                {BOOKING_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">Payment</span>
          <select
            value={paymentFilter}
            onChange={(e) => updateParams({ paymentStatus: e.target.value })}
            className="rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm"
          >
            <option value="">All payments</option>
            <option value="unpaid">Awaiting Payment</option>
            <option value="pending">Payment Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </label>
        <label className="flex min-w-52 flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">Search</span>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Property name or area…"
            className="rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-bronze"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-ink px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine"
        >
          Search
        </button>
        {(statusFilter || paymentFilter || search) && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              router.replace(pathname);
            }}
            className="rounded-full border border-ink/20 px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            Clear filters
          </button>
        )}
      </form>

      <div className="mt-8">
        {error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="font-semibold text-red-800">Could not load your bookings.</p>
            <p className="mt-1 text-sm text-red-700/80">Please refresh the page and try again.</p>
          </div>
        ) : bookings === null ? (
          <BookingSkeleton rows={3} />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No bookings found"
            message={
              statusFilter || paymentFilter || search
                ? "No visits match your filters. Try clearing them to see everything."
                : "You have not booked a site visit yet. Explore properties and pick a time that suits you."
            }
            actionLabel={statusFilter || paymentFilter || search ? undefined : "Explore properties"}
            actionHref="/properties"
          />
        ) : (
          <>
            <ul className="space-y-4">
              {bookings.map((booking) => (
                <li
                  key={booking.id}
                  className="rounded-3xl border border-ink/10 bg-white/70 p-5 sm:p-6"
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
                        {booking.visitDate} at {booking.timeSlot} · {booking.visitors} visitor
                        {booking.visitors === 1 ? "" : "s"} · Reservation{" "}
                        <BookingAmount booking={booking} />
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <BookingStatusChip status={booking.status} />
                      <PaymentStatusChip status={booking.paymentStatus} />
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Link
                      href={`/dashboard/customer/bookings/${booking.id}`}
                      className="rounded-full bg-ink px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-paper uppercase transition-colors hover:bg-pine"
                    >
                      View details
                    </Link>
                    {booking.status === "pending" ? (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => void handleCancel(booking)}
                        className="rounded-full border border-red-300 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-red-700 uppercase transition-colors hover:bg-red-50 disabled:opacity-60"
                      >
                        {busyId === booking.id ? "Cancelling…" : "Cancel visit"}
                      </button>
                    ) : null}
                    {isAwaitingPayment(booking) ? (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => void handlePayNow(booking)}
                        className="rounded-full bg-bronze px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-white uppercase transition-colors hover:bg-bronze-dark disabled:opacity-60"
                      >
                        {busyId === booking.id
                          ? "Opening payment…"
                          : `Pay ${formatBDT(booking.reservationAmountBDT)} now`}
                      </button>
                    ) : null}
                    {booking.paymentStatus === "paid" ? (
                      <Link
                        href={`/dashboard/customer/bookings/${booking.id}/receipt`}
                        className="rounded-full border border-ink/25 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze"
                      >
                        Receipt
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            {totalPages > 1 ? (
              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => updateParams({ page: String(page - 1) })}
                  className="rounded-full border border-ink/20 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase disabled:opacity-40"
                >
                  Previous
                </button>
                <p className="text-sm text-ink/60">
                  Page {page} of {totalPages}
                </p>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => updateParams({ page: String(page + 1) })}
                  className="rounded-full border border-ink/20 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

export default function CustomerBookingsPage() {
  return (
    <Suspense fallback={<BookingSkeleton rows={3} />}>
      <BookingsList />
    </Suspense>
  );
}

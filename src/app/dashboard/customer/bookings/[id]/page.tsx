"use client";

import { useConfirm } from "@/components/dashboard/confirm-dialog";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchMe } from "@/lib/admin-api";
import { API_URL } from "@/lib/auth-client";
import {
  BookingStatusChip,
  PaymentStatusChip,
  isAwaitingPayment,
} from "@/components/dashboard/booking-ui";
import {
  BOOKING_STATUS_LABELS,
  cancelBooking,
  formatBDT,
  getBooking,
  startCheckout,
  submitReview,
  type Booking,
} from "@/lib/bookings-api";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-ink/8 py-3 last:border-0">
      <dt className="text-[11px] font-semibold tracking-[0.2em] text-ink/50 uppercase">{label}</dt>
      <dd className="text-right text-sm font-medium text-ink">{value}</dd>
    </div>
  );
}

export default function CustomerBookingDetailPage() {
  const confirmDialog = useConfirm();
  const params = useParams<{ id: string }>();
  const bookingId = params.id;
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [issueText, setIssueText] = useState("");
  const [issueBusy, setIssueBusy] = useState(false);

  const load = useCallback(async () => {
    const result = await getBooking(bookingId);
    setBooking(result);
    setLoading(false);
  }, [bookingId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await getBooking(bookingId);
      if (cancelled) return;
      setBooking(result);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  async function handleCancel() {
    if (!booking) return;
    if (!(await confirmDialog(`Cancel your visit to ${booking.propertyName}?`, { confirmLabel: "Cancel visit", danger: true }))) return;
    setBusy(true);
    const ok = await cancelBooking(booking.id);
    setBusy(false);
    if (ok) {
      toast.success("Booking cancelled");
      void load();
    } else {
      toast.error("This booking can no longer be cancelled.");
    }
  }

  async function handlePayNow() {
    if (!booking) return;
    setBusy(true);
    const result = await startCheckout(booking.id);
    setBusy(false);
    if (result.ok && result.url) {
      window.location.href = result.url;
      return;
    }
    toast.error(result.error ?? "Online payment is not available right now.");
  }

  async function handleReviewSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!booking || reviewText.trim().length < 1) return;
    setReviewBusy(true);
    const result = await submitReview(booking.propertySlug, rating, reviewText.trim());
    setReviewBusy(false);
    if (result.ok) {
      toast.success("Thank you! Your review was saved.");
      setReviewText("");
    } else {
      toast.error(result.error ?? "Could not save your review.");
    }
  }

  async function handleIssueSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!booking || issueText.trim().length < 3) return;
    setIssueBusy(true);
    try {
      const me = await fetchMe();
      const response = await fetch(`${API_URL}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "booking",
          name: me?.name ?? "Customer",
          email: me?.email ?? "unknown@example.com",
          message: `Issue report for booking ${booking.id} (${booking.propertyName}, ${booking.visitDate} ${booking.timeSlot}): ${issueText.trim()}`,
          propertyId: booking.propertySlug,
          propertyName: booking.propertyName,
          preferredDate: booking.visitDate,
        }),
      });
      if (!response.ok) throw new Error("request failed");
      toast.success("Issue reported. Our team will get back to you.");
      setIssueText("");
    } catch {
      toast.error("Could not send the report. Please try again.");
    } finally {
      setIssueBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 w-40 rounded bg-ink/10" />
        <div className="mt-3 h-10 w-80 rounded bg-ink/10" />
        <div className="mt-8 h-64 rounded-3xl bg-ink/10" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-12 text-center">
        <h1 className="font-display text-2xl text-red-900">Booking not found</h1>
        <p className="mt-2 text-sm text-red-700/80">
          This booking may have been removed, or you do not have access to it.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/dashboard/customer/bookings")}
            className="rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase"
          >
            Back to my bookings
          </button>
          <Link
            href="/"
            className="rounded-full border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const paid = booking.paymentStatus === "paid";
  const canReview = booking.status === "completed" && paid;

  return (
    <div>
      <Link
        href="/dashboard/customer/bookings"
        className="text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase underline-offset-4 hover:underline"
      >
        ← Back to my bookings
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink sm:text-4xl">{booking.propertyName}</h1>
          <p className="mt-2 text-sm text-ink/60">
            Site visit on {booking.visitDate} at {booking.timeSlot}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BookingStatusChip status={booking.status} />
          <PaymentStatusChip status={booking.paymentStatus} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {booking.status === "pending" ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleCancel()}
            className="rounded-full border border-red-300 px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-red-700 uppercase transition-colors hover:bg-red-50 disabled:opacity-60"
          >
            {busy ? "Cancelling…" : "Cancel this visit"}
          </button>
        ) : null}
        {isAwaitingPayment(booking) ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handlePayNow()}
            className="rounded-full bg-bronze px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-white uppercase transition-colors hover:bg-bronze-dark disabled:opacity-60"
          >
            {busy ? "Opening payment…" : `Pay ${formatBDT(booking.reservationAmountBDT)} now`}
          </button>
        ) : null}
        {paid ? (
          <Link
            href={`/dashboard/customer/bookings/${booking.id}/receipt`}
            className="rounded-full border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            View receipt
          </Link>
        ) : null}
        <Link
          href={`/properties/${booking.categorySlug}/${booking.propertySlug}`}
          className="rounded-full border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors hover:border-bronze hover:text-bronze"
        >
          View property
        </Link>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-ink/10 bg-white/70 p-6">
          <h2 className="font-display text-xl text-ink">Visit details</h2>
          <dl className="mt-4">
            <DetailRow label="Property" value={booking.propertyName} />
            <DetailRow label="Visit date" value={booking.visitDate} />
            <DetailRow label="Time slot" value={booking.timeSlot} />
            <DetailRow label="Visitors" value={String(booking.visitors)} />
            <DetailRow label="Phone" value={booking.phone || "—"} />
            <DetailRow label="Reservation amount" value={formatBDT(booking.reservationAmountBDT)} />
            <DetailRow label="Visit status" value={BOOKING_STATUS_LABELS[booking.status]} />
            <DetailRow
              label="Payment status"
              value={
                booking.paymentStatus === "paid"
                  ? "Paid"
                  : booking.paymentStatus === "pending"
                    ? "Payment Pending"
                    : booking.paymentStatus === "failed"
                      ? "Payment Failed"
                      : booking.paymentStatus === "refunded"
                        ? "Refunded"
                        : "Awaiting Payment"
              }
            />
            <DetailRow
              label="Booked on"
              value={booking.createdAt ? new Date(booking.createdAt).toLocaleString("en-GB") : "—"}
            />
          </dl>
          {booking.note ? (
            <p className="mt-4 rounded-2xl bg-ink/5 px-4 py-3 text-sm text-ink/70">
              <span className="font-semibold text-ink">Your note:</span> {booking.note}
            </p>
          ) : null}
          {booking.statusNote ? (
            <p className="mt-3 rounded-2xl bg-bronze/10 px-4 py-3 text-sm text-ink/75">
              <span className="font-semibold text-ink">Latest update:</span> {booking.statusNote}
            </p>
          ) : null}
        </section>

        <section className="rounded-3xl border border-ink/10 bg-white/70 p-6">
          <h2 className="font-display text-xl text-ink">Status timeline</h2>
          <ol className="relative mt-6 space-y-6 border-l border-ink/15 pl-6">
            {booking.statusHistory.map((entry, index) => (
              <li key={`${entry.status}-${index}`} className="relative">
                <span
                  className={`absolute top-1 -left-[31px] h-2.5 w-2.5 rounded-full ${
                    index === booking.statusHistory.length - 1 ? "bg-bronze" : "bg-ink/30"
                  }`}
                />
                <p className="text-sm font-semibold text-ink">
                  {BOOKING_STATUS_LABELS[entry.status]}
                </p>
                <p className="text-xs text-ink/55">
                  {entry.at ? new Date(entry.at).toLocaleString("en-GB") : "—"}
                </p>
                {entry.note ? <p className="mt-1 text-sm text-ink/65">{entry.note}</p> : null}
              </li>
            ))}
          </ol>

          <div className="mt-8 border-t border-ink/10 pt-6">
            <h3 className="font-display text-lg text-ink">How payment works</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/60">
              1. We confirm your slot. 2. Preparation, then your visit. 3. Once completed, pay the
              fixed reservation amount of {formatBDT(booking.reservationAmountBDT)} in one payment.
              No advance or partial payment is needed before your visit.
            </p>
          </div>
        </section>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-ink/10 bg-white/70 p-6">
          <h2 className="font-display text-xl text-ink">Your review</h2>
          {canReview ? (
            <form onSubmit={(e) => void handleReviewSubmit(e)} className="mt-4">
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    onClick={() => setRating(star)}
                    className={`text-3xl leading-none transition-colors ${
                      star <= rating ? "text-bronze" : "text-ink/25 hover:text-bronze/60"
                    }`}
                  >
                    ★
                  </button>
                ))}
                <span className="ml-2 text-sm text-ink/60">{rating} / 5</span>
              </div>
              <label className="mt-4 block">
                <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">
                  Share your experience
                </span>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  required
                  rows={4}
                  maxLength={1000}
                  placeholder="How was the visit, the property and the manager?"
                  className="mt-2 w-full rounded-2xl border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-bronze"
                />
              </label>
              <button
                type="submit"
                disabled={reviewBusy}
                className="mt-4 rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
              >
                {reviewBusy ? "Saving…" : "Submit review"}
              </button>
            </form>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-ink/60">
              {booking.status === "completed"
                ? "Reviews open right after your payment is confirmed. Pay the reservation amount above, then share your experience here."
                : "You can review this property after your visit is completed and paid for."}
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-ink/10 bg-white/70 p-6">
          <h2 className="font-display text-xl text-ink">Report an issue</h2>
          <p className="mt-2 text-sm text-ink/60">
            Something went wrong with this visit? Tell us and our team will follow up.
          </p>
          <form onSubmit={(e) => void handleIssueSubmit(e)} className="mt-4">
            <label className="block">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">
                What happened?
              </span>
              <textarea
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                required
                rows={4}
                maxLength={1000}
                placeholder="Describe the issue briefly…"
                className="mt-2 w-full rounded-2xl border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-bronze"
              />
            </label>
            <button
              type="submit"
              disabled={issueBusy}
              className="mt-4 rounded-full border border-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors hover:bg-ink hover:text-paper disabled:opacity-60"
            >
              {issueBusy ? "Sending…" : "Send report"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

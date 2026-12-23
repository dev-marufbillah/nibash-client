"use client";

import { useConfirm } from "@/components/dashboard/confirm-dialog";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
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
  updateBookingStatus,
  type Booking,
  type BookingStatus,
} from "@/lib/bookings-api";

const NEXT_ACTIONS: Partial<Record<BookingStatus, Array<{ status: BookingStatus; label: string; danger?: boolean }>>> = {
  pending: [
    { status: "confirmed", label: "Accept visit" },
    { status: "rejected", label: "Reject visit", danger: true },
  ],
  confirmed: [{ status: "preparation", label: "Start preparation" }],
  preparation: [{ status: "in_progress", label: "Mark in progress" }],
  in_progress: [{ status: "completed", label: "Mark completed" }],
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-ink/8 py-3 last:border-0">
      <dt className="text-[11px] font-semibold tracking-[0.2em] text-ink/50 uppercase">{label}</dt>
      <dd className="text-right text-sm font-medium text-ink">{value}</dd>
    </div>
  );
}

export function BookingManageDetail({
  backHref,
  backLabel,
}: {
  backHref: string;
  backLabel: string;
}) {
  const confirmDialog = useConfirm();
  const params = useParams<{ id: string }>();
  const bookingId = params.id;
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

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

  async function handleStatus(status: BookingStatus) {
    if (!booking) return;
    if (status === "rejected" && !(await confirmDialog("Reject this visit request?", { confirmLabel: "Reject visit", danger: true }))) return;
    setBusy(true);
    const result = await updateBookingStatus(booking.id, status, note.trim());
    setBusy(false);
    if (result.ok) {
      toast.success(`Visit moved to ${BOOKING_STATUS_LABELS[status]}`);
      setNote("");
      void load();
    } else {
      toast.error(result.error ?? "Could not update this visit.");
    }
  }

  async function handleCancel() {
    if (!booking) return;
    if (!(await confirmDialog("Cancel this visit?", { confirmLabel: "Cancel visit", danger: true }))) return;
    setBusy(true);
    const ok = await cancelBooking(booking.id, note.trim());
    setBusy(false);
    if (ok) {
      toast.success("Visit cancelled");
      setNote("");
      void load();
    } else {
      toast.error("This visit can no longer be cancelled.");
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
        <h1 className="font-display text-2xl text-red-900">Visit not found</h1>
        <p className="mt-2 text-sm text-red-700/80">
          This visit may have been removed, or it is not assigned to you.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => router.push(backHref)}
            className="rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase"
          >
            Back to visits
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

  const actions = NEXT_ACTIONS[booking.status] ?? [];
  const cancellable = ["pending", "confirmed", "preparation", "in_progress"].includes(booking.status);

  return (
    <div>
      <Link
        href={backHref}
        className="text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase underline-offset-4 hover:underline"
      >
        ← {backLabel}
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink sm:text-4xl">{booking.propertyName}</h1>
          <p className="mt-2 text-sm text-ink/60">
            {booking.customerName} · {booking.visitDate} at {booking.timeSlot}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BookingStatusChip status={booking.status} />
          <PaymentStatusChip status={booking.paymentStatus} />
        </div>
      </div>

      <section className="mt-8 rounded-3xl border border-ink/10 bg-white/70 p-6">
        <h2 className="font-display text-xl text-ink">Next step</h2>
        {booking.status === "completed" ? (
          <p className="mt-3 text-sm leading-relaxed text-ink/65">
            {isAwaitingPayment(booking)
              ? `Visit completed. The customer still needs to pay ${formatBDT(booking.reservationAmountBDT)}. They will see a Pay Now button on their booking page.`
              : booking.paymentStatus === "paid"
                ? `Payment of ${formatBDT(booking.reservationAmountBDT)} is confirmed. Thank you — this visit is fully closed.`
                : "Visit completed. Payment state is shown above."}
          </p>
        ) : booking.status === "rejected" || booking.status === "cancelled" ? (
          <p className="mt-3 text-sm text-ink/65">
            This visit is closed ({BOOKING_STATUS_LABELS[booking.status]}). No further actions are
            available.
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm text-ink/65">
              Current status: <strong className="text-ink">{BOOKING_STATUS_LABELS[booking.status]}</strong>.
              Move it forward using the buttons below. Every step notifies the customer.
            </p>
            <label className="mt-5 block max-w-xl">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">
                Note to customer (optional)
              </span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={300}
                placeholder="e.g. Please bring your NID copy"
                className="mt-2 w-full rounded-full border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-bronze"
              />
            </label>
            <div className="mt-5 flex flex-wrap gap-3">
              {actions.map((action) => (
                <button
                  key={action.status}
                  type="button"
                  disabled={busy}
                  onClick={() => void handleStatus(action.status)}
                  className={
                    action.danger
                      ? "rounded-full border border-red-300 px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-red-700 uppercase transition-colors hover:bg-red-50 disabled:opacity-60"
                      : "rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
                  }
                >
                  {busy ? "Updating…" : action.label}
                </button>
              ))}
              {cancellable ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleCancel()}
                  className="rounded-full border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors hover:border-red-400 hover:text-red-600 disabled:opacity-60"
                >
                  Cancel visit
                </button>
              ) : null}
            </div>
          </>
        )}
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-ink/10 bg-white/70 p-6">
          <h2 className="font-display text-xl text-ink">Customer & visit</h2>
          <dl className="mt-4">
            <DetailRow label="Customer" value={booking.customerName} />
            <DetailRow label="Email" value={booking.customerEmail} />
            <DetailRow label="Phone" value={booking.phone || "—"} />
            <DetailRow label="Visit date" value={booking.visitDate} />
            <DetailRow label="Time slot" value={booking.timeSlot} />
            <DetailRow label="Visitors" value={String(booking.visitors)} />
            <DetailRow label="Reservation amount" value={formatBDT(booking.reservationAmountBDT)} />
            <DetailRow
              label="Requested on"
              value={booking.createdAt ? new Date(booking.createdAt).toLocaleString("en-GB") : "—"}
            />
          </dl>
          {booking.note ? (
            <p className="mt-4 rounded-2xl bg-ink/5 px-4 py-3 text-sm text-ink/70">
              <span className="font-semibold text-ink">Customer note:</span> {booking.note}
            </p>
          ) : null}
          {booking.statusNote ? (
            <p className="mt-3 rounded-2xl bg-bronze/10 px-4 py-3 text-sm text-ink/75">
              <span className="font-semibold text-ink">Latest note:</span> {booking.statusNote}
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
            <Link
              href={`/properties/${booking.categorySlug}/${booking.propertySlug}`}
              className="text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase underline-offset-4 hover:underline"
            >
              View public property page →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

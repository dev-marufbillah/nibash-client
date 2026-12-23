"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  formatBDT,
  getBooking,
  listPayments,
  verifyPayment,
  type Booking,
  type Transaction,
} from "@/lib/bookings-api";

type Phase = "checking" | "paid" | "pending" | "error";

export default function PaymentSuccessPage() {
  const params = useParams<{ id: string }>();
  const bookingId = params.id;
  const [phase, setPhase] = useState<Phase>("checking");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [attemptKey, setAttemptKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [bookingResult, paymentsResult] = await Promise.all([
          getBooking(bookingId),
          listPayments({ bookingId, limit: 20 }),
        ]);
        if (cancelled) return;
        setBooking(bookingResult);
        const tx = paymentsResult?.transactions?.[0] ?? null;
        setTransaction(tx);
        if (!tx) {
          setPhase(bookingResult?.paymentStatus === "paid" ? "paid" : "pending");
          return;
        }
        if (tx.status === "paid") {
          setPhase("paid");
          return;
        }
        const verified = await verifyPayment(tx.id);
        if (cancelled) return;
        if (verified.transaction) setTransaction(verified.transaction);
        if (verified.transaction?.status === "paid" || verified.alreadyPaid) {
          setPhase("paid");
          const refreshed = await getBooking(bookingId);
          if (!cancelled && refreshed) setBooking(refreshed);
        } else {
          setPhase("pending");
        }
      } catch {
        if (!cancelled) setPhase("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bookingId, attemptKey]);

  return (
    <div className="mx-auto max-w-2xl text-center">
      {phase === "checking" ? (
        <>
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-ink/15 border-t-bronze" aria-label="Checking payment" />
          <h1 className="font-display mt-8 text-3xl text-ink">Confirming your payment…</h1>
          <p className="mt-3 text-sm text-ink/60">
            We are verifying with the payment provider. This usually takes a few seconds.
          </p>
        </>
      ) : phase === "paid" ? (
        <>
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl text-emerald-700" aria-hidden>
            ✓
          </div>
          <p className="mt-6 text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
            Payment successful
          </p>
          <h1 className="font-display mt-3 text-4xl text-ink">Thank you!</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/65">
            Your reservation payment
            {transaction ? ` of ${formatBDT(transaction.amountBDT)}` : ""}
            {booking ? ` for ${booking.propertyName}` : ""} is confirmed. A receipt is ready below,
            and you can now share a review of your visit.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={`/dashboard/customer/bookings/${bookingId}/receipt`}
              className="rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
            >
              View receipt
            </Link>
            <Link
              href={`/dashboard/customer/bookings/${bookingId}`}
              className="rounded-full border border-ink/25 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              Back to booking
            </Link>
          </div>
        </>
      ) : phase === "pending" ? (
        <>
          <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
            Almost there
          </p>
          <h1 className="font-display mt-3 text-4xl text-ink">Payment still confirming</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/65">
            The provider has not confirmed this payment yet. It may take a moment — checking again
            is safe and will not charge you twice.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setAttemptKey((k) => k + 1)}
              className="rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
            >
              Check again
            </button>
            <Link
              href={`/dashboard/customer/bookings/${bookingId}`}
              className="rounded-full border border-ink/25 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              Back to booking
            </Link>
          </div>
        </>
      ) : (
        <>
          <h1 className="font-display text-3xl text-ink">We could not confirm the payment</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/65">
            Please check again in a moment, or return to your booking page. If money left your
            account, it will either settle as paid or be refunded automatically.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setAttemptKey((k) => k + 1)}
              className="rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
            >
              Try again
            </button>
            <Link
              href={`/dashboard/customer/bookings/${bookingId}`}
              className="rounded-full border border-ink/25 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              Back to booking
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

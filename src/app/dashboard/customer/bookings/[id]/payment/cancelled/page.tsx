"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

export default function PaymentCancelledPage() {
  const params = useParams<{ id: string }>();
  const bookingId = params.id;

  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Payment cancelled
      </p>
      <h1 className="font-display mt-3 text-4xl text-ink">No payment was taken</h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/65">
        You cancelled the payment on the provider page, so nothing was charged. Your booking is
        still safe — you can pay whenever you are ready from the booking page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/dashboard/customer/bookings/${bookingId}`}
          className="rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
        >
          Back to booking
        </Link>
        <Link
          href="/"
          className="rounded-full border border-ink/25 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

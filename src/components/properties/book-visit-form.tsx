"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { FlipCalendar } from "@/components/calendar/flip-calendar";
import { useSession } from "@/lib/auth-client";
import { createBooking, formatBDT, TIME_SLOTS } from "@/lib/bookings-api";

const inputClass =
  "w-full border border-ink/20 bg-transparent px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-bronze";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase";

interface BookVisitFormProps {
  propertySlug: string;
  propertyName: string;
  reservationAmountBDT: number;
}

/**
 * "Book a site visit" form on the property detail page. Logged-in
 * customers create a real booking (pending until the manager confirms);
 * the fixed reservation amount is only payable after the visit completes.
 * Guests are prompted to sign in first (and return to this page after).
 */
export function BookVisitForm({
  propertySlug,
  propertyName,
  reservationAmountBDT,
}: BookVisitFormProps) {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<string>("10:00 AM");
  const [visitors, setVisitors] = useState(1);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookedId, setBookedId] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!date) {
      setError("Please pick a visit date on the calendar.");
      return;
    }
    setSubmitting(true);
    const result = await createBooking({
      propertySlug,
      visitDate: date,
      timeSlot: slot,
      visitors,
      phone: phone.trim() || undefined,
      note: note.trim() || undefined,
    });
    setSubmitting(false);
    if (result.ok && result.booking) {
      setBookedId(result.booking.id);
      toast.success("Visit request sent — the manager will confirm shortly.");
    } else {
      setError(
        result.error ??
          "Could not book this visit. The slot may already be taken — please try another time.",
      );
    }
  }

  return (
    <section aria-labelledby="book-visit-heading" className="mt-20 border border-ink/10 px-6 py-10 sm:px-10">
      <h2 id="book-visit-heading" className="font-display text-2xl tracking-[0.06em] uppercase md:text-3xl">
        Book a site visit
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/65">
        Pick a date and time to see {propertyName} in person. No payment is needed now — the
        reservation amount
        {reservationAmountBDT > 0 ? ` of ${formatBDT(reservationAmountBDT)}` : ""} is payable once,
        after your visit is completed.
      </p>

      {bookedId ? (
        <div role="status" className="mt-8 border border-pine/40 bg-pine/5 px-4 py-4 text-sm text-pine">
          <p className="font-semibold">Your visit request is in.</p>
          <p className="mt-1 text-pine/80">
            The property manager will confirm your slot shortly. Track it any time in your
            dashboard.
          </p>
          <Link
            href={`/dashboard/customer/bookings/${bookedId}`}
            className="mt-4 inline-block rounded-full bg-ink px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine"
          >
            View my booking
          </Link>
        </div>
      ) : isPending ? (
        <p className="mt-8 text-sm text-ink/60" role="status">
          Loading…
        </p>
      ) : !session?.user ? (
        <div className="mt-8 border border-ink/15 bg-white/60 px-5 py-6">
          <p className="text-sm text-ink/70">
            You need a (free) account to book a visit, so we can confirm your slot and keep you
            updated at every step.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(pathname ?? "/properties")}`}
              className="rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
            >
              Sign in to book
            </Link>
            <Link
              href={`/register?callbackUrl=${encodeURIComponent(pathname ?? "/properties")}`}
              className="rounded-full border border-ink/25 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              Create account
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={(event) => void handleSubmit(event)} className="mt-8 grid gap-6 sm:grid-cols-2">
          <div>
            <FlipCalendar value={date} onChange={setDate} label="Visit date" />
          </div>
          <div className="space-y-5">
            <div>
              <label htmlFor="visit-slot" className={labelClass}>Time slot</label>
              <select
                id="visit-slot"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className={inputClass}
              >
                {TIME_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="visit-visitors" className={labelClass}>Visitors</label>
              <input
                id="visit-visitors"
                type="number"
                min={1}
                max={20}
                required
                value={visitors}
                onChange={(e) => setVisitors(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="visit-phone" className={labelClass}>Phone (optional)</label>
              <input
                id="visit-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 …"
                className={inputClass}
                autoComplete="tel"
              />
            </div>
            <div>
              <label htmlFor="visit-note" className={labelClass}>Note for the manager (optional)</label>
              <input
                id="visit-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                placeholder="Anything we should prepare?"
                className={inputClass}
              />
            </div>
          </div>
          {error ? (
            <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2">
              {error}
            </p>
          ) : null}
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-ink px-8 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
            >
              {submitting ? "Booking…" : "Book this visit"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { API_URL } from "@/lib/auth-client";

const inputClass =
  "w-full border border-ink/20 bg-transparent px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-bronze";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase";

interface VisitRequestFormProps {
  propertyId: string;
  propertyName: string;
}

/** "Plan a visit" form on the property detail page; posts to /api/requests. */
export function VisitRequestForm({ propertyId, propertyName }: VisitRequestFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState(`I would like to plan a visit to ${propertyName}.`);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "visit",
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: message.trim(),
          propertyId,
          propertyName,
          preferredDate: preferredDate || undefined,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Could not send your visit request. Please try again.");
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your visit request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="visit-form-heading" className="mt-20 border border-ink/10 px-6 py-10 sm:px-10">
      <h2 id="visit-form-heading" className="font-display text-2xl tracking-[0.06em] uppercase md:text-3xl">
        Plan a visit
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/65">
        Tell us when works for you and our team will confirm a time to see {propertyName} in person.
      </p>

      {sent ? (
        <p role="status" className="mt-8 border border-pine/40 bg-pine/5 px-4 py-4 text-sm text-pine">
          Thank you — your visit request has been received. We will email you to confirm the time.
        </p>
      ) : (
        <form onSubmit={(event) => void handleSubmit(event)} className="mt-8 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="visit-name" className={labelClass}>Your name</label>
            <input id="visit-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={inputClass} autoComplete="name" />
          </div>
          <div>
            <label htmlFor="visit-email" className={labelClass}>Email</label>
            <input id="visit-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} autoComplete="email" />
          </div>
          <div>
            <label htmlFor="visit-phone" className={labelClass}>Phone (optional)</label>
            <input id="visit-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 …" className={inputClass} autoComplete="tel" />
          </div>
          <div>
            <label htmlFor="visit-date" className={labelClass}>Preferred date (optional)</label>
            <input id="visit-date" type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="visit-message" className={labelClass}>Message</label>
            <textarea id="visit-message" required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={inputClass} />
          </div>
          {error ? (
            <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2">{error}</p>
          ) : null}
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-ink px-8 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
            >
              {submitting ? "Sending…" : "Request a visit"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

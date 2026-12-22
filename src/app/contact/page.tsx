"use client";

import { useState, type FormEvent } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { API_URL } from "@/lib/auth-client";

const inputClass =
  "w-full border border-ink/20 bg-transparent px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-bronze";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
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
        body: JSON.stringify({ type: "contact", name: name.trim(), email: email.trim(), phone: phone.trim(), message: message.trim() }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Could not send your message. Please try again.");
      }
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto max-w-[1400px] px-5 pt-36 pb-24 sm:px-8 lg:px-12 lg:pt-44 lg:pb-32">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Nibash Estates
        </p>
        <h1 className="mt-3 font-display text-4xl font-light tracking-[0.06em] uppercase md:text-6xl">
          Contact us
        </h1>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <p className="max-w-md text-base leading-relaxed text-ink/70">
              Questions about a project, a visit, or leasing? Send us a message and our team will
              get back to you. For anything urgent, call or WhatsApp us directly.
            </p>
            <ul className="mt-10 space-y-4 text-base text-ink/75">
              <li className="flex items-center gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-bronze" aria-hidden="true" />
                {brandConfig.address}
              </li>
              <li>
                <a href={brandConfig.phoneHref} className="flex items-center gap-3 transition-colors hover:text-bronze">
                  <Phone className="h-5 w-5 shrink-0 text-bronze" aria-hidden="true" />
                  {brandConfig.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${brandConfig.email}`} className="flex items-center gap-3 transition-colors hover:text-bronze">
                  <Mail className="h-5 w-5 shrink-0 text-bronze" aria-hidden="true" />
                  {brandConfig.email}
                </a>
              </li>
              <li>
                <a href={brandConfig.whatsappHref} target="_blank" rel="noreferrer" className="flex items-center gap-3 transition-colors hover:text-bronze">
                  <MessageCircle className="h-5 w-5 shrink-0 text-bronze" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
          </div>

          <div>
            {sent ? (
              <div className="border border-pine/40 bg-pine/5 px-6 py-10" role="status">
                <h2 className="font-display text-2xl tracking-[0.06em] uppercase">Message received</h2>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">
                  Thank you — our team will reply to your email shortly. If your enquiry is urgent,
                  please call us at {brandConfig.phoneDisplay}.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 border border-ink/25 px-5 py-2.5 text-[11px] font-semibold tracking-[0.24em] uppercase transition-colors hover:border-bronze hover:text-bronze"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className={labelClass}>Your name</label>
                    <input id="contact-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={inputClass} autoComplete="name" />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={labelClass}>Email</label>
                    <input id="contact-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} autoComplete="email" />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-phone" className={labelClass}>Phone (optional)</label>
                  <input id="contact-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 …" className={inputClass} autoComplete="tel" />
                </div>
                <div>
                  <label htmlFor="contact-message" className={labelClass}>Message</label>
                  <textarea id="contact-message" required rows={6} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className={inputClass} />
                </div>
                {error ? (
                  <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
                ) : null}
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-ink px-8 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
                >
                  {submitting ? "Sending…" : "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

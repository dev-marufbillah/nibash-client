"use client";

import { Bot, Send, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { adminFetch } from "@/lib/admin-api";
import { formatBDT } from "@/lib/bookings-api";
import { useSession } from "@/lib/auth-client";
import type { Property } from "@/lib/properties";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended?: Property[];
}

interface AssistantResponse {
  reply: string;
  recommended?: Property[];
}

/**
 * Floating property assistant (Gemini-backed on the server). Only
 * recommends real published properties — the server builds the catalogue
 * from the database and re-validates every slug it returns.
 */
export function AssistantWidget() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I am the Nibash Estates assistant. Tell me what you are looking for — for example, “a 3-bedroom flat in Uttara under the reservation budget” — and I will suggest matching properties.",
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, open, sending]);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    const history = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setSending(true);
    const result = await adminFetch<AssistantResponse>("/assistant/chat", {
      method: "POST",
      body: JSON.stringify({ message: text, history }),
    });
    setSending(false);
    const data = result.data;
    if (result.ok && data?.reply) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          recommended: data.recommended ?? [],
        },
      ]);
      return;
    }
    const fallback =
      result.status === 503
        ? "The AI assistant is not configured yet. Please browse the properties page, or contact our team — we will gladly help you find a home."
        : "Sorry, the assistant could not answer right now. Please try again in a moment.";
    setMessages((prev) => [...prev, { role: "assistant", content: fallback }]);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close property assistant" : "Open property assistant"}
        className="fixed bottom-5 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase shadow-lg transition-colors hover:bg-pine sm:left-6"
      >
        {open ? <X className="h-4 w-4" aria-hidden /> : <Bot className="h-4 w-4" aria-hidden />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask Nibash"}</span>
      </button>

      {open ? (
        <section
          aria-label="Nibash Estates property assistant"
          className="fixed bottom-24 left-4 z-40 flex h-[min(560px,78vh)] w-[min(400px,92vw)] flex-col overflow-hidden rounded-3xl border border-ink/15 bg-paper shadow-2xl sm:left-6"
        >
          <header className="flex items-center justify-between bg-ink px-5 py-4 text-paper">
            <div>
              <p className="font-display text-base tracking-wide uppercase">Ask Nibash</p>
              <p className="text-[11px] text-paper/60">Recommends real published properties only</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-full border border-paper/30 p-1.5 transition-colors hover:bg-paper/10"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </header>

          {!session?.user ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <p className="text-sm leading-relaxed text-ink/65">
                Sign in (free) to chat with the assistant about properties that match your needs.
              </p>
              <Link
                href="/login"
                className="mt-5 rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
              >
                Sign in
              </Link>
            </div>
          ) : (
            <>
              <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "ml-auto bg-ink text-paper"
                        : "bg-white text-ink shadow-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    {message.recommended && message.recommended.length > 0 ? (
                      <ul className="mt-3 space-y-2">
                        {message.recommended.map((property) => (
                          <li key={property.slug}>
                            <Link
                              href={`/properties/${property.categorySlug}/${property.slug}`}
                              className="block rounded-xl border border-ink/10 bg-paper px-3 py-2.5 text-ink transition-colors hover:border-bronze"
                            >
                              <span className="block text-sm font-semibold">{property.name}</span>
                              <span className="block text-xs text-ink/60">
                                {property.categoryLabel} · {property.area}, {property.city}
                                {property.reservationAmountBDT > 0
                                  ? ` · Reservation ${formatBDT(property.reservationAmountBDT)}`
                                  : ""}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
                {sending ? (
                  <p className="max-w-[88%] rounded-2xl bg-white px-4 py-3 text-sm text-ink/55 shadow-sm" role="status">
                    Thinking…
                  </p>
                ) : null}
              </div>

              <form onSubmit={(e) => void handleSend(e)} className="border-t border-ink/10 bg-white px-3 py-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="assistant-input" className="sr-only">
                    Ask about properties
                  </label>
                  <input
                    id="assistant-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={1000}
                    placeholder="e.g. A family flat in Mirpur…"
                    className="min-w-0 flex-1 rounded-full border border-ink/20 bg-paper px-4 py-2.5 text-sm outline-none focus:border-bronze"
                  />
                  <button
                    type="submit"
                    disabled={sending || !input.trim()}
                    aria-label="Send message"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-colors hover:bg-pine disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      ) : null}
    </>
  );
}

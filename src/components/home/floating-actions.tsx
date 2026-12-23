"use client";

import { ArrowUp, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { brandConfig } from "@/config/brand";
import { cn } from "@/lib/utils";

const tabClass =
  "inline-flex h-14 w-11 items-center justify-center rounded-l-xl bg-paper/85 text-ink shadow-[0_10px_30px_rgba(16,22,19,0.18)] ring-1 ring-ink/10 backdrop-blur transition-colors hover:bg-paper";

export function FloatingActions() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => {
    const lenis = window.__nibashLenis;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="fixed right-0 top-[58%] z-40 flex flex-col gap-2">
        <a href={brandConfig.phoneHref} aria-label={`Call ${brandConfig.name}`} className={tabClass}>
          <Phone className="h-5 w-5" aria-hidden="true" />
        </a>
        <a
          href={brandConfig.whatsappHref}
          target="_blank"
          rel="noreferrer"
          aria-label={`Chat with ${brandConfig.name} on WhatsApp`}
          className={tabClass}
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
      <button
        type="button"
        onClick={toTop}
        aria-label="Back to top"
        className={cn(
          "fixed bottom-5 right-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper shadow-[0_12px_30px_rgba(16,22,19,0.3)] transition-all duration-300 hover:bg-bronze hover:text-ink sm:right-6",
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
        )}
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </button>
    </>
  );
}

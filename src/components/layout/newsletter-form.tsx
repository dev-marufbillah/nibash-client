"use client";

import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function NewsletterForm({
  id = "newsletter-email",
  className,
  compact = false,
}: {
  id?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <form
      className={cn("flex w-full items-stretch border-b border-paper/35", className)}
      onSubmit={(event) => {
        event.preventDefault();
        toast.success("Thank you — you are on the list.", {
          description: "This demo form is connected later with the email service.",
        });
        event.currentTarget.reset();
      }}
    >
      <label htmlFor={id} className="sr-only">
        Email address for newsletter
      </label>
      <input
        id={id}
        name="email"
        type="email"
        required
        placeholder="Enter your email"
        className="min-w-0 flex-1 bg-transparent py-3 text-sm text-paper placeholder:text-paper/45 focus:outline-none"
      />
      <button
        type="submit"
        className={cn(
          "group inline-flex shrink-0 items-center gap-2 bg-paper py-3 text-[11px] font-semibold tracking-[0.28em] text-ink uppercase transition-colors hover:bg-bronze hover:text-ink",
          compact ? "px-4" : "px-5",
        )}
      >
        Subscribe
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
      </button>
    </form>
  );
}

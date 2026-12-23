import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Unauthorized",
  description: "This page needs a different account. Sign in with the right role to continue.",
};

export default function UnauthorizedPage() {
  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto flex max-w-xl flex-col items-center px-5 pt-40 pb-24 text-center md:pt-48">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-bronze/40 bg-white/70 text-bronze">
          <ShieldAlert className="h-7 w-7" aria-hidden />
        </span>
        <p className="mt-8 text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Unauthorized
        </p>
        <h1 className="mt-4 font-display text-4xl leading-[1.12] font-light md:text-5xl">
          This door opens for another account
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-ink/65 md:text-base">
          The page you asked for belongs to a different role — customer, property manager or
          admin. Sign in with the right account, or head back home and keep exploring.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/login"
            className="inline-flex items-center gap-3 bg-ink px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine"
          >
            Sign in
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-3 border border-ink/30 px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            Back to homepage
          </Link>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center px-5 py-40 text-center sm:px-8 lg:px-12">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">404</p>
        <h1 className="mt-4 font-display text-4xl font-light tracking-[0.06em] uppercase md:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-ink/65">
          The page you are looking for may have moved, or the project may no longer be published.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/properties"
            className="bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine"
          >
            Browse properties
          </Link>
          <Link
            href="/"
            className="border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

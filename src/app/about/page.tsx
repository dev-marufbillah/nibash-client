import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Nibash Estates connects customers with professional property developers and managers in Bangladesh — explore, book a visit, and reserve with confidence.",
};

const values = [
  {
    title: "Verified partners",
    text: "Properties reach the catalogue only through verified property managers, reviewed by our admin team.",
  },
  {
    title: "Transparent by default",
    text: "Every listing shows exactly what is included and the fixed reservation amount before you book.",
  },
  {
    title: "No payment surprises",
    text: "Visits are free to request. You pay only after your visit is completed, in one secure transaction.",
  },
  {
    title: "Human, end to end",
    text: "A named property manager confirms, prepares and completes your visit — then reviews keep everyone honest.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto max-w-7xl px-5 pt-32 pb-20 sm:px-8 md:pt-40 lg:px-12">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          About Nibash Estates
        </p>
        <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[1.08] font-light md:text-6xl">
          Homes shaped by light, land and lasting craft.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink/70 md:text-lg">
          Nibash Estates is an online platform connecting customers with professional property
          developers and managers across Bangladesh. Explore published residences, commercial
          spaces, condominiums and land; see exactly what each property includes; book a site
          visit at a time that suits you; track its progress from confirmation to completion;
          and pay the fixed reservation amount only after your visit is done.
        </p>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-3xl border border-ink/10 bg-white/70 p-6 transition-colors hover:border-bronze"
            >
              <h2 className="font-display text-xl">{value.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{value.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap gap-4">
          <Link
            href="/properties"
            className="inline-flex items-center gap-3 bg-ink px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine"
          >
            Explore Properties
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-3 border border-ink/30 px-7 py-3.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            Talk to our team
          </Link>
        </div>
      </div>
    </div>
  );
}

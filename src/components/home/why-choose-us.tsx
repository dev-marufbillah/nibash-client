import {
  BadgeCheck,
  CalendarCheck,
  ReceiptText,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

const reasons = [
  {
    icon: BadgeCheck,
    title: "Verified Partners",
    text: "Every property is published by a verified property manager after review.",
  },
  {
    icon: SlidersHorizontal,
    title: "Flexible Options",
    text: "Choose your own date and time slot that fits your schedule.",
  },
  {
    icon: ReceiptText,
    title: "Transparent Pricing",
    text: "Each property shows exactly what is included and its fixed reservation amount up front.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking Management",
    text: "Track every visit from request to completion in one dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Online Payments",
    text: "Pay only after your visit is completed, through a verified payment gateway.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="bg-pine text-paper" aria-labelledby="why-choose-us-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Why choose us
        </p>
        <h2
          id="why-choose-us-heading"
          className="mt-4 max-w-2xl font-display text-4xl leading-[1.12] font-light md:text-5xl"
        >
          A calmer way to find your next space
        </h2>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <div
                key={reason.title}
                className="rounded-3xl border border-paper/15 bg-paper/5 p-6 transition-colors hover:border-bronze"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-bronze text-ink">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-lg">{reason.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/70">{reason.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { CalendarCheck2, ClipboardList, KeyRound, Search } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Explore properties",
    text: "Browse published residences, commercial spaces, condominiums and land with photos, complete feature lists and transparent reservation amounts.",
  },
  {
    icon: ClipboardList,
    title: "Submit your visit requirements",
    text: "Pick a date and time slot, add your visitors and any special requirements. No payment is needed to request a site visit.",
  },
  {
    icon: CalendarCheck2,
    title: "Confirm your booking",
    text: "The property manager reviews your request, confirms your slot and prepares everything before you arrive.",
  },
  {
    icon: KeyRound,
    title: "Enjoy your visit",
    text: "Visit in person — and only after your completed visit, pay the fixed reservation amount securely online.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-paper text-ink" aria-labelledby="how-it-works-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          How it works
        </p>
        <h2
          id="how-it-works-heading"
          className="mt-4 max-w-2xl font-display text-4xl leading-[1.12] font-light md:text-5xl"
        >
          From browsing to booking in four simple steps
        </h2>

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="group rounded-3xl border border-ink/10 bg-white/70 p-6 transition-colors hover:border-bronze"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-pine text-paper">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="font-display text-2xl text-bronze">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-display text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

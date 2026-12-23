import { ManagerPropertyForm } from "@/components/dashboard/property-form";

export default function NewManagerPropertyPage() {
  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Property Manager
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Add a Property</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        The new listing is assigned to you automatically. Fill in the features customers care
        about — they appear on the public page.
      </p>
      <div className="mt-8">
        <ManagerPropertyForm />
      </div>
    </div>
  );
}

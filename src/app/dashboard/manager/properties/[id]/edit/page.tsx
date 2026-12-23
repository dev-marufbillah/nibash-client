"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ManagerPropertyForm } from "@/components/dashboard/property-form";
import { getManagerProperty } from "@/lib/bookings-api";
import type { Property } from "@/lib/properties";

export default function EditManagerPropertyPage() {
  const params = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await getManagerProperty(params.id);
      if (cancelled) return;
      setProperty(result);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (loading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-ink/10" aria-label="Loading property" />;
  }

  if (!property) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-12 text-center">
        <h1 className="font-display text-2xl text-red-900">Property not found</h1>
        <p className="mt-2 text-sm text-red-700/80">
          This property does not exist or is not assigned to you.
        </p>
        <Link
          href="/dashboard/manager/properties"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase"
        >
          Back to my properties
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Property Manager
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Edit Property</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Changes save to the live listing. The reservation amount applies to future payments.
      </p>
      <div className="mt-8">
        <ManagerPropertyForm initial={property} propertyId={property.slug} />
      </div>
    </div>
  );
}

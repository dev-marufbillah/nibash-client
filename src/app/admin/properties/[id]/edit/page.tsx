"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminGuard } from "@/components/admin/admin-guard";
import { PropertyForm, type PropertyFormValues } from "@/components/admin/property-form";
import { adminFetch } from "@/lib/admin-api";

function EditPropertyContent() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const [property, setProperty] = useState<PropertyFormValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const result = await adminFetch<{ property: PropertyFormValues }>(
        `/admin/properties/${encodeURIComponent(id)}`,
      );
      if (cancelled) return;
      if (!result.ok || !result.data?.property) {
        setError("Could not load this property. It may have been deleted.");
      } else {
        setProperty(result.data.property);
      }
      setLoading(false);
    }
    if (id) void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <p className="text-sm text-ink/60" role="status">
        Loading property…
      </p>
    );
  }

  if (error || !property) {
    return (
      <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
        {error || "Property not found."}
      </p>
    );
  }

  return (
    <>
      <h2 className="font-display text-2xl tracking-[0.06em] uppercase">Edit property</h2>
      <p className="mt-2 mb-8 text-sm text-ink/60">
        Editing <span className="font-medium text-ink">{property.name}</span>. Changes save to the
        live database immediately.
      </p>
      <PropertyForm initial={property} />
    </>
  );
}

// Real-time admin data: render this dynamic route on demand (Cache Components).
export const instant = false;

export default function EditPropertyPage() {
  return (
    <AdminGuard>
      <Suspense
        fallback={
          <p className="text-sm text-ink/60" role="status">
            Loading property…
          </p>
        }
      >
        <EditPropertyContent />
      </Suspense>
    </AdminGuard>
  );
}

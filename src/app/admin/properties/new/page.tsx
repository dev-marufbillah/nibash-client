"use client";

import { AdminGuard } from "@/components/admin/admin-guard";
import { PropertyForm } from "@/components/admin/property-form";

export default function NewPropertyPage() {
  return (
    <AdminGuard>
      <h2 className="font-display text-2xl tracking-[0.06em] uppercase">New property</h2>
      <p className="mt-2 mb-8 text-sm text-ink/60">
        Create a listing. It appears on the public site once “Published” is on.
      </p>
      <PropertyForm />
    </AdminGuard>
  );
}

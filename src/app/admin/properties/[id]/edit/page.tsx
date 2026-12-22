import { Suspense } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { EditPropertyContent } from "@/components/admin/edit-property-content";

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

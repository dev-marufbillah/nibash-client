import { AdminGuard } from "@/components/admin/admin-guard";
import { EditPropertyContent } from "@/components/admin/edit-property-content";

// Real-time admin data: render this dynamic route on demand (Cache Components).
export const instant = false;

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AdminGuard>
      <EditPropertyContent id={id} />
    </AdminGuard>
  );
}

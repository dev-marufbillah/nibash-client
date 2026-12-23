import type { ReactNode } from "react";
import { ConfirmProvider } from "@/components/dashboard/confirm-dialog";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ConfirmProvider>
      <DashboardShell>{children}</DashboardShell>
    </ConfirmProvider>
  );
}

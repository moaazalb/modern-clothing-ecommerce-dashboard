import type { ReactElement, ReactNode } from "react";

import { AdminGuard } from "@/components/layout/AdminGuard";
import { AdminShell } from "@/components/layout/AdminShell";

interface DashboardLayoutProps {
  children: ReactNode;
}

/**
 * Frame of every dashboard page: access control and the sidebar shell.
 * The login page lives outside this group, so it has no sidebar.
 *
 * @param props - Layout props.
 * @returns The dashboard frame.
 */
export default function DashboardLayout({
  children,
}: Readonly<DashboardLayoutProps>): ReactElement {
  return (
    <AdminGuard>
      <AdminShell>{children}</AdminShell>
    </AdminGuard>
  );
}
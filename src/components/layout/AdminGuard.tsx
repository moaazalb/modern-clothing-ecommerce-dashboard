"use client";

import type { ReactElement, ReactNode } from "react";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { isAdminUser } from "@/features/auth/lib/isAdminUser";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useAppSelector } from "@/store/hooks";

interface AdminGuardProps {
  children: ReactNode;
}

/**
 * Shows an "access denied" page to a signed-in user who is not an admin,
 * with a way to sign out and use another account.
 *
 * @param props - Component props.
 * @returns The children for admins, otherwise the denial page.
 */
function AdminRoleGate({ children }: AdminGuardProps): ReactElement {
  const user = useAppSelector((state) => state.auth.user);
  const logout = useLogout();

  if (!isAdminUser(user)) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F8F4ED] px-4 text-center">
        <h1 className="text-2xl font-bold text-[#4B3621]">Access denied</h1>

        <p className="max-w-sm text-sm text-[#806B56]">
          This dashboard is only for store administrators. Sign out and use an
          administrator account.
        </p>

        <Button
          type="button"
          onClick={() => void logout()}
          className="bg-[#A87945] text-white hover:bg-[#4B3621]"
        >
          Sign out
        </Button>
      </main>
    );
  }

  return <>{children}</>;
}

/**
 * Protects the dashboard: the visitor must be signed in (otherwise the
 * login page opens) and must have the admin role.
 *
 * It is only a convenience: the backend rejects non-admin requests on its own.
 *
 * @param props - Component props.
 * @param props.children - The dashboard.
 * @returns The protected dashboard.
 */
export function AdminGuard({ children }: AdminGuardProps): ReactElement {
  return (
    <ProtectedRoute>
      <AdminRoleGate>{children}</AdminRoleGate>
    </ProtectedRoute>
  );
}
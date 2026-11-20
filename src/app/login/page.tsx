import type { Metadata } from "next";
import type { ReactElement } from "react";

import { AdminLoginForm } from "@/components/login/AdminLoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

/**
 * Dashboard sign-in page.
 *
 * @returns The sign-in page.
 */
export default function LoginPage(): ReactElement {
  return <AdminLoginForm />;
}
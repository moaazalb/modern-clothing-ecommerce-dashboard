import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

import { ADMIN_NAV_GROUPS } from "@/components/layout/admin-navigation";
import { PageHeader } from "@/components/admin/ui/PageHeader";

export const metadata: Metadata = {
  title: "Dashboard",
};

/**
 * Dashboard home: shortcuts to every section of the navigation.
 *
 * @returns The home page.
 */
export default function DashboardHomePage(): ReactElement {
  const groups = ADMIN_NAV_GROUPS.map((group) => ({
    label: group.label,
    items: group.items.filter((item) => item.href !== "/"),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Manage your store from one place."
      />

      <div className="flex flex-col gap-8">
        {groups.map((group) => (
          <section key={group.label} aria-label={group.label}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#A87945]">
              {group.label}
            </h2>

            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="block h-full rounded-xl border border-[#E8D8C3] bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <Icon className="mb-3 size-5 text-[#A87945]" aria-hidden="true" />
                      <p className="font-semibold text-[#4B3621]">{item.label}</p>
                      <p className="mt-1 text-sm text-[#806B56]">{item.description}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
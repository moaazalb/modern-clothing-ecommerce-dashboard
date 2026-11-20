"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

import { ADMIN_NAV_GROUPS } from "@/components/layout/admin-navigation";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { capitalizeFirst } from "@/lib/utils/string/string";
import { useAppSelector } from "@/store/hooks";

interface AdminSidebarProps {
  /** Called when a link is clicked (the mobile drawer closes itself). */
  onNavigate?: () => void;
}

/**
 * Checks whether a navigation item is the current page (or contains it).
 *
 * @param pathname - Current path.
 * @param href - Item path.
 * @returns True when the item should be highlighted.
 */
function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The whole dashboard navigation in one column: brand, grouped links and
 * the signed-in admin with the sign-out button. The desktop sidebar and the
 * mobile drawer both render it.
 *
 * @param props - Component props.
 * @param props.onNavigate - Called when a link is clicked.
 * @returns The sidebar content.
 */
export function AdminSidebar({ onNavigate }: AdminSidebarProps): ReactElement {
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);
  const logout = useLogout();

  const displayName = user
    ? capitalizeFirst(`${user.firstName} ${user.lastName}`.trim())
    : "";

  return (
    <div className="flex h-full flex-col bg-white">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex h-16 shrink-0 items-center gap-2 border-b border-[#E8D8C3] px-6"
      >
        <span className="text-lg font-bold tracking-tight text-[#4B3621]">Store</span>

        <span className="rounded bg-[#4B3621] px-2 py-0.5 text-xs font-semibold text-[#F8F4ED]">
          Admin
        </span>
      </Link>

      <nav
        aria-label="Dashboard navigation"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[#A87945]">
              {group.label}
            </p>

            <ul className="flex flex-col gap-1">
              {group.items.map((item) => {
                const isActive = isActivePath(pathname, item.href);
                const Icon = item.icon;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#A87945] text-white"
                          : "text-[#4B3621] hover:bg-[#F8F4ED] hover:text-[#A87945]"
                      }`}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-[#E8D8C3] p-4">
        <div className="mb-3 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#A87945] text-sm font-semibold text-white"
          >
            {displayName.charAt(0).toUpperCase() || "A"}
          </span>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#4B3621]">{displayName}</p>
            <p className="text-xs text-[#806B56]">Administrator</p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => void logout()}
          className="w-full gap-2 border-[#D6B58A] text-[#4B3621] hover:bg-[#F8F4ED]"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </Button>
      </div>
    </div>
  );
}
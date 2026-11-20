"use client";

import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { AdminSidebar } from "@/components/layout/AdminSidebar";

interface AdminShellProps {
  children: ReactNode;
}

/**
 * Dashboard frame. On large screens the sidebar is fixed on the side and
 * there is no header at all. On small screens a slim bar only holds the
 * menu button, and the same sidebar opens as a drawer.
 *
 * @param props - Component props.
 * @param props.children - The current dashboard page.
 * @returns The shell.
 */
export function AdminShell({ children }: AdminShellProps): ReactElement {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  const closeMenu = (): void => setIsMenuOpen(false);

  // Escape closes the drawer.
  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <div className="min-h-screen bg-[#F8F4ED]">
      <a
        href="#admin-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 border-e border-[#E8D8C3] lg:block">
        <AdminSidebar />
      </aside>

      {/* Mobile bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[#E8D8C3] bg-white px-4 lg:hidden">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
          className="rounded-md p-2 text-[#4B3621] hover:bg-[#F8F4ED]"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <span className="text-base font-bold tracking-tight text-[#4B3621]">
          Store Admin
        </span>
      </div>

      {/* Mobile drawer */}
      {isMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-50 lg:hidden"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={closeMenu}
            className="absolute inset-0 bg-[#4B3621]/40"
          />

          <div className="absolute inset-y-0 start-0 w-72 max-w-[85%] shadow-xl">
            <AdminSidebar onNavigate={closeMenu} />
          </div>
        </div>
      )}

      <main id="admin-content" className="lg:ps-64">
        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
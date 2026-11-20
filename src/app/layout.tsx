import type { Metadata } from "next";
import { Geist, Inter } from "next/font/google";
import type { ReactElement, ReactNode } from "react";

import { AuthInitializer } from "@/components/auth/AuthInitializer";
import { StoreProvider } from "@/components/providers/StoreProvider";

import "@/app/globals.css";
import { cn } from "@/lib/utils/utils";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-next",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Dashboard" },
  robots: { index: false, follow: false },
};

interface RootLayoutProps {
  children: ReactNode;
}

/**
 * Root layout of the internal dashboard: fonts, the Redux store and the
 * session initialization. Search engines are told not to index it.
 *
 * @param props - Layout props.
 * @returns The document.
 */
export default function RootLayout({
  children,
}: Readonly<RootLayoutProps>): ReactElement {
  return (
    <html lang="en" className={cn("font-sans", geist.variable, inter.variable)}>
      <body>
        <StoreProvider>
          <AuthInitializer>{children}</AuthInitializer>
        </StoreProvider>
      </body>
    </html>
  );
}